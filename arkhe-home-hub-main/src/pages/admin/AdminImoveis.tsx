import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search, Save, X, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import ImageUploader from '@/components/admin/ImageUploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { imoveisApi } from '@/api/imoveisApi';
import { cidadesRJ, getBairrosPorCidade, cidadeTemBairrosPredefinidos } from '@/data/locationsRJ';
import { formatCurrency, tipoLabels, finalidadeLabels, statusLabels } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { Imovel } from '@/types';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const AdminImoveis = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: imoveisData, isLoading: isFetching } = useQuery({
    queryKey: ['admin-imoveis'],
    queryFn: imoveisApi.getImoveis,
  });

  const imoveis = imoveisData || [];

  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingImovel, setEditingImovel] = useState<Imovel | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);

  const [cidadeOpen, setCidadeOpen] = useState(false);
  const [bairroOpen, setBairroOpen] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    tipo: 'casa' as Imovel['tipo'],
    bairro: '',
    cidade: '',
    valor: '',
    finalidade: 'venda' as Imovel['finalidade'],
    status: 'disponivel' as Imovel['status'],
    quartos: '',
    banheiros: '',
    area: '',
    area: '',
    vagas: '',
    destaque: false,
  });

  const bairrosDisponiveis = useMemo(() => {
    return getBairrosPorCidade(formData.cidade);
  }, [formData.cidade]);

  const filteredImoveis = imoveis.filter((imovel) =>
    imovel.titulo.toLowerCase().includes(search.toLowerCase()) ||
    imovel.cidade.toLowerCase().includes(search.toLowerCase()) ||
    imovel.bairro.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenDialog = (imovel: Imovel) => {
    setEditingImovel(imovel);
    setFormData({
      titulo: imovel.titulo,
      descricao: imovel.descricao,
      tipo: imovel.tipo,
      bairro: imovel.bairro,
      cidade: imovel.cidade,
      valor: imovel.valor.toString(),
      finalidade: imovel.finalidade,
      status: imovel.status,
      quartos: imovel.quartos?.toString() || '',
      banheiros: imovel.banheiros?.toString() || '',
      area: imovel.area?.toString() || '',
      vagas: imovel.vagas?.toString() || '',
      destaque: imovel.destaque || false,
    });
    setImages([]);
    setIsDialogOpen(true);
  };

  const handleCidadeChange = (cidade: string) => {
    setFormData(prev => ({ ...prev, cidade, bairro: '' }));
    setCidadeOpen(false);
  };

  const handleBairroChange = (bairro: string) => {
    setFormData(prev => ({ ...prev, bairro }));
    setBairroOpen(false);
  };

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; imovelData: Partial<Imovel> }) => {
      // Handle optional image uploads first
      let updatedImageUrls = editingImovel?.imagens || [];
      if (images.length > 0) {
        const newUrls = [];
        for (const file of images) {
          const url = await imoveisApi.uploadImage(file);
          newUrls.push(url);
        }
        updatedImageUrls = [...updatedImageUrls, ...newUrls];
      }
      return imoveisApi.updateImovel(data.id, { ...data.imovelData, imagens: updatedImageUrls });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-imoveis'] });
      toast({ title: 'Sucesso', description: 'Imóvel atualizado!' });
      setIsDialogOpen(false);
      setIsLoading(false);
    },
    onError: (err) => {
      console.error(err);
      toast({ title: 'Erro', description: 'Falha ao atualizar imóvel.', variant: 'destructive' });
      setIsLoading(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: imoveisApi.deleteImovel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-imoveis'] });
      toast({ title: 'Sucesso', description: 'Imóvel removido!' });
    },
    onError: (err) => {
      console.error(err);
      toast({ title: 'Erro', description: 'Falha ao remover imóvel.', variant: 'destructive' });
    }
  });

  const handleSave = async () => {
    if (!formData.titulo || !formData.valor || !formData.cidade) {
      toast({
        title: 'Erro',
        description: 'Preencha os campos obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    if (formData.destaque && !editingImovel?.destaque) {
      try {
        const count = await imoveisApi.countFeatured();
        if (count >= 6) {
          toast({
            title: 'Erro',
            description: 'Limite máximo de 6 imóveis em destaque atingido. Remova um destaque antes de adicionar outro.',
            variant: 'destructive',
          });
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.error(err);
      }
    }

    updateMutation.mutate({
      id: editingImovel!.id,
      imovelData: {
        titulo: formData.titulo,
        descricao: formData.descricao,
        tipo: formData.tipo,
        bairro: formData.bairro,
        cidade: formData.cidade,
        valor: parseFloat(formData.valor),
        finalidade: formData.finalidade,
        status: formData.status,
        quartos: formData.quartos ? parseInt(formData.quartos) : 0,
        banheiros: formData.banheiros ? parseInt(formData.banheiros) : 0,
        area: formData.area ? parseFloat(formData.area) : 0,
        vagas: formData.vagas ? parseInt(formData.vagas) : 0,
        destaque: formData.destaque,
      }
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Certeza que deseja remover este imóvel?')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (status: Imovel['status']) => {
    switch (status) {
      case 'disponivel':
        return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'vendido':
        return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      case 'alugado':
        return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
    }
  };

  return (
    <AdminLayout title="Gestão de Imóveis">
      <Card variant="elevated">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Imóveis Cadastrados</CardTitle>
          <Link to="/admin/cadastrar">
            <Button variant="gold" className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Imóvel
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título, cidade ou bairro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-secondary"
            />
          </div>

          {/* Table */}
          <div className="rounded-lg border border-border overflow-hidden">
            {isFetching ? (
              <div className="py-12 flex justify-center items-center gap-3 text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin" />
                Carregando imóveis...
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50">
                    <TableHead>Imóvel</TableHead>
                    <TableHead>Localização</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Destaque</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredImoveis.map((imovel) => (
                    <TableRow key={imovel.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-lg overflow-hidden bg-secondary">
                            <img src={imovel.imagens[0]} alt={imovel.titulo} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{imovel.titulo}</p>
                            <Badge variant="outline" className="text-xs">
                              {finalidadeLabels[imovel.finalidade]}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-foreground">{imovel.bairro}</p>
                        <p className="text-sm text-muted-foreground">{imovel.cidade}</p>
                      </TableCell>
                      <TableCell>{tipoLabels[imovel.tipo]}</TableCell>
                      <TableCell className="font-semibold text-primary">
                        {formatCurrency(imovel.valor)}
                      </TableCell>
                      <TableCell>
                        {imovel.destaque ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 shadow-[0_0_10px_rgba(250,204,21,0.5)] border border-yellow-500">
                            ⭐ Em Destaque
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(imovel.status)}>
                          {statusLabels[imovel.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(imovel)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(imovel.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          {filteredImoveis.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum imóvel encontrado.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-xl font-serif">Editar Imóvel</DialogTitle>
          </DialogHeader>

          <div className="space-y-8 py-4">
            {/* Basic Info */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                Informações Básicas
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="titulo">Título *</Label>
                  <Input
                    id="titulo"
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    placeholder="Ex: Casa Moderna com Piscina"
                    className="bg-secondary"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="descricao">Descrição</Label>
                  <Textarea
                    id="descricao"
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    placeholder="Descreva o imóvel..."
                    className="bg-secondary min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valor">Valor *</Label>
                  <Input
                    id="valor"
                    type="number"
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    placeholder="Ex: 500000"
                    className="bg-secondary"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={formData.tipo} onValueChange={(v) => setFormData({ ...formData, tipo: v as Imovel['tipo'] })}>
                    <SelectTrigger className="bg-secondary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casa">Casa</SelectItem>
                      <SelectItem value="apartamento">Apartamento</SelectItem>
                      <SelectItem value="terreno">Terreno</SelectItem>
                      <SelectItem value="comercial">Comercial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Finalidade</Label>
                  <Select value={formData.finalidade} onValueChange={(v) => setFormData({ ...formData, finalidade: v as Imovel['finalidade'] })}>
                    <SelectTrigger className="bg-secondary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="venda">Venda</SelectItem>
                      <SelectItem value="aluguel">Aluguel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v as Imovel['status'] })}>
                    <SelectTrigger className="bg-secondary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="disponivel">Disponível</SelectItem>
                      <SelectItem value="vendido">Vendido</SelectItem>
                      <SelectItem value="alugado">Alugado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                Localização (Rio de Janeiro)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Cidade *</Label>
                  <Popover open={cidadeOpen} onOpenChange={setCidadeOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={cidadeOpen}
                        className="w-full justify-between bg-secondary"
                      >
                        {formData.cidade || 'Selecione a cidade...'}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Buscar cidade..." />
                        <CommandList>
                          <CommandEmpty>Cidade não encontrada.</CommandEmpty>
                          <CommandGroup>
                            {cidadesRJ.map((cidade) => (
                              <CommandItem
                                key={cidade}
                                value={cidade}
                                onSelect={() => handleCidadeChange(cidade)}
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4',
                                    formData.cidade === cidade ? 'opacity-100' : 'opacity-0'
                                  )}
                                />
                                {cidade}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Bairro *</Label>
                  {cidadeTemBairrosPredefinidos(formData.cidade) ? (
                    <Popover open={bairroOpen} onOpenChange={setBairroOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={bairroOpen}
                          className="w-full justify-between bg-secondary"
                          disabled={!formData.cidade}
                        >
                          {formData.bairro || 'Selecione o bairro...'}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Buscar bairro..." />
                          <CommandList>
                            <CommandEmpty>Bairro não encontrado.</CommandEmpty>
                            <CommandGroup>
                              {bairrosDisponiveis.map((bairro) => (
                                <CommandItem
                                  key={bairro}
                                  value={bairro}
                                  onSelect={() => handleBairroChange(bairro)}
                                >
                                  <Check
                                    className={cn(
                                      'mr-2 h-4 w-4',
                                      formData.bairro === bairro ? 'opacity-100' : 'opacity-0'
                                    )}
                                  />
                                  {bairro}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  ) : (
                    <Input
                      value={formData.bairro}
                      onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                      placeholder={formData.cidade ? 'Digite o bairro...' : 'Selecione a cidade primeiro'}
                      className="bg-secondary"
                      disabled={!formData.cidade}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                Detalhes
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="quartos">Quartos</Label>
                  <Input
                    id="quartos"
                    type="number"
                    min="0"
                    value={formData.quartos}
                    onChange={(e) => setFormData({ ...formData, quartos: e.target.value })}
                    className="bg-secondary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="banheiros">Banheiros</Label>
                  <Input
                    id="banheiros"
                    type="number"
                    min="0"
                    value={formData.banheiros}
                    onChange={(e) => setFormData({ ...formData, banheiros: e.target.value })}
                    className="bg-secondary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="area">Área (m²)</Label>
                  <Input
                    id="area"
                    type="number"
                    min="0"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="bg-secondary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vagas">Vagas</Label>
                  <Input
                    id="vagas"
                    type="number"
                    min="0"
                    value={formData.vagas}
                    onChange={(e) => setFormData({ ...formData, vagas: e.target.value })}
                    className="bg-secondary"
                  />
                </div>
                
                <div className="space-y-2 md:col-span-4 mt-2">
                  <Label>⭐ Colocar em Destaque</Label>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, destaque: !prev.destaque }))}
                    className={`w-full p-3 border rounded-lg font-bold transition-all duration-300 shadow-sm ${formData.destaque ? 'bg-gradient-to-r from-amber-200 to-yellow-400 border-yellow-500 text-yellow-900 shadow-[0_0_15px_rgba(250,204,21,0.3)]' : 'bg-secondary border-border text-muted-foreground hover:bg-secondary/80'}`}
                  >
                    {formData.destaque ? '⭐ ATIVADO' : 'DESATIVADO'}
                  </button>
                  <p className="text-xs text-muted-foreground mt-1 text-center">O imóvel aparecerá na seção "Imóveis em Destaque" da página inicial (Máximo 6).</p>
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                Imagens
              </h3>
              <ImageUploader
                images={images}
                onImagesChange={setImages}
                maxImages={10}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center gap-4 pt-4 border-t border-border">
              <Button 
                variant="destructive" 
                onClick={() => {
                  if(editingImovel) {
                     handleDelete(editingImovel.id);
                     setIsDialogOpen(false);
                  }
                }} 
                disabled={isLoading}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </Button>

              <div className="flex justify-end gap-4">
                <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isLoading}>
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
                <Button variant="gold" onClick={handleSave} disabled={isLoading} className="min-w-32">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Salvar Alterações
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminImoveis;

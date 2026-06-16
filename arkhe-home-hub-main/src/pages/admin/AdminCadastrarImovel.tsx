import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Save, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import ImageUploader from '@/components/admin/ImageUploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { cidadesRJ, getBairrosPorCidade, cidadeTemBairrosPredefinidos } from '@/data/locationsRJ';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Imovel } from '@/types';
import { imoveisApi } from '@/api/imoveisApi';

const AdminCadastrarImovel = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);

  const [cidadeOpen, setCidadeOpen] = useState(false);
  const [bairroOpen, setBairroOpen] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    tipo: 'casa' as Imovel['tipo'],
    cidade: '',
    bairro: '',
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

  const handleCidadeChange = (cidade: string) => {
    setFormData(prev => ({ ...prev, cidade, bairro: '' }));
    setCidadeOpen(false);
  };

  const handleBairroChange = (bairro: string) => {
    setFormData(prev => ({ ...prev, bairro }));
    setBairroOpen(false);
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.titulo.trim()) {
      toast({ title: 'Erro', description: 'Informe o título do imóvel.', variant: 'destructive' });
      return;
    }
    if (!formData.valor || parseFloat(formData.valor) <= 0) {
      toast({ title: 'Erro', description: 'Informe um valor válido.', variant: 'destructive' });
      return;
    }
    if (!formData.cidade.trim()) {
      toast({ title: 'Erro', description: 'Informe a cidade.', variant: 'destructive' });
      return;
    }
    if (!formData.bairro.trim()) {
      toast({ title: 'Erro', description: 'Informe o bairro.', variant: 'destructive' });
      return;
    }
    if (images.length === 0) {
      toast({ title: 'Erro', description: 'Adicione pelo menos 1 imagem.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);

    try {
      if (formData.destaque) {
        const count = await imoveisApi.countFeatured();
        if (count >= 6) {
          toast({ title: 'Erro', description: 'Limite máximo de 6 imóveis em destaque atingido. Remova um destaque antes de adicionar outro.', variant: 'destructive' });
          setIsLoading(false);
          return;
        }
      }

      // 1. Upload Images
      const uploadedImageUrls: string[] = [];
      for (const file of images) {
        try {
          const url = await imoveisApi.uploadImage(file);
          uploadedImageUrls.push(url);
        } catch (uploadErr: any) {
          console.error('Image upload failed', uploadErr);
          toast({ 
            title: 'Erro de Upload no Supabase', 
            description: `Falha ao subir imagem. Detalhe: ${uploadErr?.message || 'Verifique se o bucket "imoveis-imagens" existe e é público no painel do Supabase.'}`, 
            variant: 'destructive' 
          });
          setIsLoading(false);
          return;
        }
      }

      // 2. Create Property
      const newImovel = {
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
        imagens: uploadedImageUrls,
        destaque: formData.destaque
      };

      await imoveisApi.createImovel(newImovel as any);

      // 3. Sync Real-time
      queryClient.invalidateQueries({ queryKey: ['admin-imoveis'] });

      toast({
        title: 'Sucesso!',
        description: 'Imóvel cadastrado com sucesso no Supabase.',
      });

      navigate('/admin/imoveis');
    } catch (error: any) {
      console.error('Database Error:', error);
      toast({
        title: 'Erro de Banco de Dados',
        description: `Falha ao salvar imóvel no banco. Detalhe: ${error?.message || 'Verifique se as permissões RLS da tabela "imoveis" estão configuradas corretamente para INSERT.'}`,
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminLayout title="Cadastrar Imóvel">
      <div className="max-w-4xl mx-auto">
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-xl font-serif">Novo Imóvel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Basic Info */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">
                Informações Básicas
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="titulo">Título do Imóvel *</Label>
                  <Input
                    id="titulo"
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    placeholder="Ex: Casa Moderna com Piscina na Barra"
                    className="bg-secondary"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="descricao">Descrição</Label>
                  <Textarea
                    id="descricao"
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    placeholder="Descreva detalhadamente o imóvel, suas características e diferenciais..."
                    className="bg-secondary min-h-32"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valor">Valor (R$) *</Label>
                  <Input
                    id="valor"
                    type="number"
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    placeholder="Ex: 1500000"
                    className="bg-secondary"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Tipo de Imóvel</Label>
                  <Select
                    value={formData.tipo}
                    onValueChange={(v) => setFormData({ ...formData, tipo: v as Imovel['tipo'] })}
                  >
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
                  <Select
                    value={formData.finalidade}
                    onValueChange={(v) => setFormData({ ...formData, finalidade: v as Imovel['finalidade'] })}
                  >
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
                  <Select
                    value={formData.status}
                    onValueChange={(v) => setFormData({ ...formData, status: v as Imovel['status'] })}
                  >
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
                Detalhes do Imóvel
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
                Imagens do Imóvel
              </h3>
              <ImageUploader
                images={images}
                onImagesChange={setImages}
                maxImages={10}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-6 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => navigate('/admin/imoveis')}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                variant="gold"
                size="lg"
                onClick={handleSubmit}
                disabled={isLoading}
                className="gap-2 min-w-40"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Cadastrar Imóvel
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminCadastrarImovel;

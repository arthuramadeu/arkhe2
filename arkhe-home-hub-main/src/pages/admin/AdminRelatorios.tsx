import { useState } from 'react';
import { Download, FileBarChart, Building2, Heart, Calendar } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockImoveis } from '@/data/mockData';
import { formatCurrency, formatDate, tipoLabels, statusLabels, finalidadeLabels } from '@/lib/constants';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const AdminRelatorios = () => {
  const [periodo, setPeriodo] = useState('all');

  // Property stats
  const imoveisPorTipo = Object.entries(
    mockImoveis.reduce((acc, i) => {
      acc[i.tipo] = (acc[i.tipo] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name: tipoLabels[name], value }));

  const imoveisPorStatus = Object.entries(
    mockImoveis.reduce((acc, i) => {
      acc[i.status] = (acc[i.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name: statusLabels[name], value }));

  const imoveisPorFinalidade = Object.entries(
    mockImoveis.reduce((acc, i) => {
      acc[i.finalidade] = (acc[i.finalidade] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name: finalidadeLabels[name], value }));

  const imoveisPorCidade = Object.entries(
    mockImoveis.reduce((acc, i) => {
      acc[i.cidade] = (acc[i.cidade] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Mock favorites data (will come from database)
  const favoritosPorImovel = [
    { name: 'Cobertura Leblon', value: 32 },
    { name: 'Casa Moderna Barra', value: 28 },
    { name: 'Apt Ipanema', value: 21 },
    { name: 'Apt Copacabana', value: 15 },
    { name: 'Casa Icaraí', value: 12 },
  ];

  const COLORS = ['hsl(40, 50%, 55%)', 'hsl(40, 60%, 70%)', 'hsl(40, 45%, 40%)', 'hsl(220, 70%, 50%)'];

  return (
    <AdminLayout title="Relatórios">
      {/* Filters */}
      <Card variant="elevated" className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Período:</span>
              </div>
              <Select value={periodo} onValueChange={setPeriodo}>
                <SelectTrigger className="w-40 bg-secondary">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todo o período</SelectItem>
                  <SelectItem value="7d">Últimos 7 dias</SelectItem>
                  <SelectItem value="30d">Últimos 30 dias</SelectItem>
                  <SelectItem value="90d">Últimos 90 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="goldOutline" className="gap-2">
              <Download className="h-4 w-4" />
              Exportar Relatório
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="imoveis" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="imoveis" className="gap-2">
            <Building2 className="h-4 w-4" />
            Imóveis
          </TabsTrigger>
          <TabsTrigger value="favoritos" className="gap-2">
            <Heart className="h-4 w-4" />
            Favoritos
          </TabsTrigger>
        </TabsList>

        {/* Imóveis Tab */}
        <TabsContent value="imoveis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* By Type Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-lg">Imóveis por Tipo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={imoveisPorTipo}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {imoveisPorTipo.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* By Status Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-lg">Imóveis por Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={imoveisPorStatus}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          color: 'hsl(var(--foreground))',
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Quantidade" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* By Finalidade Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-lg">Imóveis por Finalidade</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={imoveisPorFinalidade}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {imoveisPorFinalidade.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* By City Chart */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-lg">Imóveis por Cidade</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={imoveisPorCidade}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          color: 'hsl(var(--foreground))',
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Quantidade" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Properties Table */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="text-lg">Lista de Imóveis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/50">
                      <TableHead>Título</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Cidade</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Finalidade</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Cadastro</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockImoveis.map((imovel) => (
                      <TableRow key={imovel.id}>
                        <TableCell className="font-medium">{imovel.titulo}</TableCell>
                        <TableCell>{tipoLabels[imovel.tipo]}</TableCell>
                        <TableCell>{imovel.cidade}</TableCell>
                        <TableCell className="text-primary font-semibold">
                          {formatCurrency(imovel.valor)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{finalidadeLabels[imovel.finalidade]}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{statusLabels[imovel.status]}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(imovel.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Favoritos Tab */}
        <TabsContent value="favoritos" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-lg">Imóveis Mais Favoritados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={favoritosPorImovel} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={120} 
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          color: 'hsl(var(--foreground))',
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Favoritos" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-lg">Resumo de Favoritos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 rounded-lg bg-secondary">
                    <span className="text-muted-foreground">Total de Favoritos</span>
                    <span className="text-2xl font-bold text-foreground">108</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-lg bg-secondary">
                    <span className="text-muted-foreground">Imóveis Favoritados</span>
                    <span className="text-2xl font-bold text-foreground">{mockImoveis.length}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-lg bg-secondary">
                    <span className="text-muted-foreground">Usuários Únicos</span>
                    <span className="text-2xl font-bold text-foreground">45</span>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-lg bg-secondary">
                    <span className="text-muted-foreground">Média por Imóvel</span>
                    <span className="text-2xl font-bold text-foreground">13.5</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminRelatorios;

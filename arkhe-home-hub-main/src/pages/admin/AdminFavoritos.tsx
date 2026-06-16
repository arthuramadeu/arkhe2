import { Heart, Building2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockImoveis } from '@/data/mockData';
import { formatCurrency } from '@/lib/constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminFavoritos = () => {
  // Mock favorite data
  const favoritosData = [
    { imovel_id: '1', count: 24, imovel: mockImoveis.find((i) => i.id === '1') },
    { imovel_id: '2', count: 18, imovel: mockImoveis.find((i) => i.id === '2') },
    { imovel_id: '3', count: 15, imovel: mockImoveis.find((i) => i.id === '3') },
    { imovel_id: '4', count: 12, imovel: mockImoveis.find((i) => i.id === '4') },
    { imovel_id: '5', count: 8, imovel: mockImoveis.find((i) => i.id === '5') },
    { imovel_id: '6', count: 5, imovel: mockImoveis.find((i) => i.id === '6') },
  ];

  const chartData = favoritosData.map((f) => ({
    name: f.imovel?.titulo.slice(0, 20) + '...' || 'Imóvel',
    favoritos: f.count,
  }));

  const totalFavoritos = favoritosData.reduce((acc, f) => acc + f.count, 0);

  return (
    <AdminLayout title="Favoritos">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total de Favoritos</p>
                <p className="text-3xl font-bold text-foreground">{totalFavoritos}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-gold flex items-center justify-center">
                <Heart className="h-6 w-6 text-primary-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Imóveis Favoritados</p>
                <p className="text-3xl font-bold text-foreground">{favoritosData.length}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-gold flex items-center justify-center">
                <Building2 className="h-6 w-6 text-primary-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Média por Imóvel</p>
                <p className="text-3xl font-bold text-foreground">
                  {(totalFavoritos / favoritosData.length).toFixed(1)}
                </p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-gold flex items-center justify-center">
                <Heart className="h-6 w-6 text-primary-foreground" fill="currentColor" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-lg">Imóveis Mais Favoritados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={150}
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
                  <Bar dataKey="favoritos" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-lg">Ranking de Favoritos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50">
                    <TableHead>#</TableHead>
                    <TableHead>Imóvel</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead className="text-right">Favoritos</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {favoritosData.map((item, index) => (
                    <TableRow key={item.imovel_id}>
                      <TableCell className="font-bold text-primary">{index + 1}º</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg overflow-hidden bg-secondary">
                            <img
                              src={item.imovel?.imagens[0] || '/placeholder.svg'}
                              alt={item.imovel?.titulo}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="font-medium text-foreground text-sm">
                            {item.imovel?.titulo}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-primary font-semibold">
                        {formatCurrency(item.imovel?.valor || 0)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Heart className="h-4 w-4 text-primary" fill="currentColor" />
                          <span className="font-bold">{item.count}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminFavoritos;

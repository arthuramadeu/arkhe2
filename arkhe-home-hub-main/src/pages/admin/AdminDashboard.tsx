import { Building2, Home, CheckCircle, TrendingUp, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/admin/AdminLayout';
import DashboardCard from '@/components/admin/DashboardCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { imoveisApi } from '@/api/imoveisApi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

const AdminDashboard = () => {
  const { data: imoveisData, isLoading } = useQuery({
    queryKey: ['admin-imoveis'],
    queryFn: imoveisApi.getImoveis,
  });

  const { data: favoritosCountData } = useQuery({
    queryKey: ['admin-favoritos-count'],
    queryFn: imoveisApi.getFavoritosCount,
  });

  const imoveis = imoveisData || [];

  const totalImoveis = imoveis.length;
  const imoveisDisponiveis = imoveis.filter((i) => i.status === 'disponivel').length;
  const imoveisCasa = imoveis.filter((i) => i.tipo === 'casa').length;
  const imoveisApt = imoveis.filter((i) => i.tipo === 'apartamento').length;
  const imoveisComercial = imoveis.filter((i) => i.tipo === 'comercial').length;
  const imoveisTerreno = imoveis.filter((i) => i.tipo === 'terreno').length;

  const stats = [
    { title: 'Total', value: totalImoveis, icon: Building2, trend: { value: 12, positive: true } },
    { title: 'Disponíveis', value: imoveisDisponiveis, icon: Home, trend: { value: 5, positive: true } },
    { title: 'Casas', value: imoveisCasa, icon: Home },
    { title: 'Apartamentos', value: imoveisApt, icon: Building2 },
    { title: 'Comercial', value: imoveisComercial, icon: Building2 },
    { title: 'Terrenos', value: imoveisTerreno, icon: Home },
  ];

  // Real views from Supabase
  const chartData = imoveis
    .slice() // create a copy before sorting
    .sort((a, b) => (b.visualizacoes || 0) - (a.visualizacoes || 0))
    .map((imovel) => {
      return {
        name: imovel.titulo.length > 20 ? imovel.titulo.substring(0, 20) + '...' : imovel.titulo,
        views: imovel.visualizacoes || 0,
      };
    });

  return (
    <AdminLayout title="Dashboard">
      {/* Unified Stats Grid */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {stats.map((stat) => (
          <motion.div key={stat.title} variants={itemVariants}>
            <motion.div
              whileHover={{ y: -2, boxShadow: '0 0 20px hsl(var(--primary) / 0.15)' }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <DashboardCard {...stat} />
            </motion.div>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        {/* Views Chart */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-lg">Visualizações por Imóvel</CardTitle>
          </CardHeader>
          <CardContent>
            <div style={{ height: Math.max(320, chartData.length * 40) }} className="w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                  <YAxis dataKey="name" type="category" width={160} stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                  <Bar dataKey="views" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Visualizações" animationDuration={1200} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Properties */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
      >
        <Card variant="elevated" className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Imóveis Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center p-8"><p className="text-muted-foreground">Carregando...</p></div>
              ) : imoveis.slice(0, 5).map((imovel, index) => (
                <motion.div
                  key={imovel.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 hover:bg-secondary/70 transition-colors"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.05, duration: 0.3 }}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg overflow-hidden bg-secondary">
                      <img src={imovel.imagens[0]} alt={imovel.titulo} className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{imovel.titulo}</p>
                      <p className="text-sm text-muted-foreground">{imovel.bairro}, {imovel.cidade}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">
                      {imovel.finalidade === 'venda' 
                        ? `R$ ${imovel.valor.toLocaleString('pt-BR')}`
                        : `R$ ${imovel.valor.toLocaleString('pt-BR')}/mês`
                      }
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{imovel.status}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AdminLayout>
  );
};

export default AdminDashboard;

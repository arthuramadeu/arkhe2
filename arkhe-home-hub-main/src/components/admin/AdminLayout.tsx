import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Building2, FileBarChart, LogOut, ChevronLeft, Menu, Heart, PlusCircle, Plug
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import logo from '@/assets/logo.png';
import { supabase } from '@/integrations/supabase/client';

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
}

const AdminLayout = ({ children, title }: AdminLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/login');
      } else {
        setIsCheckingAuth(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/login');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/imoveis', icon: Building2, label: 'Imóveis' },
    { to: '/admin/cadastrar', icon: PlusCircle, label: 'Cadastrar Imóvel' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (isCheckingAuth) {
    return <div className="min-h-screen bg-background flex flex-col items-center justify-center text-foreground font-serif text-lg">Verificando Credenciais...</div>;
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <motion.aside
        className="fixed left-0 top-0 h-full bg-charcoal border-r border-border z-50"
        animate={{ width: collapsed ? 64 : 256 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                className="flex items-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <img src={logo} alt="Arkhe" className="h-8 w-auto" />
                <span className="font-serif font-semibold text-primary">Arkhe</span>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-md hover:bg-secondary transition-colors text-muted-foreground"
            whileTap={{ scale: 0.9 }}
          >
            {collapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </motion.button>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label }, index) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <Link to={to}>
                <Button
                  variant={isActive(to) ? 'gold' : 'ghost'}
                  className={`w-full justify-start gap-3 ${collapsed ? 'px-3' : ''}`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </Link>
            </motion.div>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="absolute bottom-4 left-0 right-0 px-3 space-y-2">
          <Link to="/">
            <Button variant="ghost" className={`w-full justify-start gap-3 ${collapsed ? 'px-3' : ''}`}>
              <ChevronLeft className="h-5 w-5 shrink-0" />
              {!collapsed && <span>Ver Site</span>}
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            className={`w-full justify-start gap-3 text-destructive hover:text-destructive ${collapsed ? 'px-3' : ''}`}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!collapsed && <span>Sair</span>}
          </Button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <motion.main
        className="flex-1"
        animate={{ marginLeft: collapsed ? 64 : 256 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Header */}
        <header className="h-16 bg-charcoal border-b border-border flex items-center justify-between px-6 sticky top-0 z-40">
          <motion.h1
            className="text-xl font-serif font-semibold text-foreground"
            key={title}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {title}
          </motion.h1>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">Admin</p>
              <p className="text-xs text-muted-foreground">paulopires</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-gradient-gold flex items-center justify-center text-primary-foreground font-semibold">
              PP
            </div>
          </div>
        </header>

        {/* Page Content */}
        <motion.div
          className="p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          {children}
        </motion.div>
      </motion.main>
    </div>
  );
};

export default AdminLayout;

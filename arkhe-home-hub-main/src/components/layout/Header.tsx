import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X, Home, Building2, Info, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from 'framer-motion';
import logo from '@/assets/logo.png';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 50);
  });

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: '/', label: 'Início', icon: Home },
    { to: '/imoveis', label: 'Imóveis', icon: Building2 },
    { to: '/sobre', label: 'Sobre', icon: Info },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-background/90 backdrop-blur-xl border-b border-border/50 shadow-lg shadow-black/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="container mx-auto px-4">
        <div
          className={`flex items-center justify-between transition-all duration-500 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1.5 group">
            <motion.img
              src={logo}
              alt="Arkhe Consultoria"
              className="w-auto transition-all duration-500"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{
                scale: scrolled ? 0.92 : 1,
                opacity: 1,
              }}
              whileHover={{
                scale: scrolled ? 0.95 : 1.03,
                filter: 'drop-shadow(0 0 12px hsl(40 50% 55% / 0.5))',
              }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              style={{ height: scrolled ? '2.5rem' : '3rem' }}
            />
            <motion.div
              className="hidden sm:block"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <h1 className="text-xl font-serif font-semibold text-primary">Arkhe</h1>
              <p className="text-xs text-muted-foreground -mt-1">Consultoria Imobiliária</p>
            </motion.div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }, index) => (
              <motion.div
                key={to}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1, duration: 0.5 }}
              >
                <Link to={to} className="relative group px-4 py-2 block">
                  <span
                    className={`text-sm font-medium transition-colors duration-300 ${
                      isActive(to) ? 'text-primary' : 'text-foreground/80 group-hover:text-primary'
                    }`}
                  >
                    {label}
                  </span>
                  {/* Animated underline */}
                  <span
                    className={`absolute bottom-0 left-4 right-4 h-0.5 bg-primary transition-transform duration-300 origin-left ${
                      isActive(to) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                  {/* Hover slide effect */}
                  <motion.span
                    className="absolute inset-0 bg-primary/5 rounded-md"
                    initial={{ opacity: 0, y: 4 }}
                    whileHover={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  />
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Link to="/login" className="ml-4">
                <Button variant="goldOutline" className="gap-2">
                  <LogIn className="h-4 w-4" />
                  Área Admin
                </Button>
              </Link>
            </motion.div>
          </nav>

          {/* Mobile Menu Button */}
          <motion.button
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {isMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="h-6 w-6" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="h-6 w-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.nav
              className="md:hidden border-t border-border/50 overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <div className="py-4 flex flex-col gap-2">
                {navLinks.map(({ to, label, icon: Icon }, index) => (
                  <motion.div
                    key={to}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                  >
                    <Link to={to} onClick={() => setIsMenuOpen(false)}>
                      <Button
                        variant={isActive(to) ? 'gold' : 'ghost'}
                        className="w-full justify-start gap-3"
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </Button>
                    </Link>
                  </motion.div>
                ))}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                >
                  <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="goldOutline" className="w-full justify-start gap-3 mt-2">
                      <LogIn className="h-4 w-4" />
                      Área Admin
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Header;

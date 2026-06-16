import { useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { imoveisApi } from '@/api/imoveisApi';
import { ArrowRight, Building2, Home as HomeIcon, Map, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SearchBar from '@/components/search/SearchBar';
import ImovelCard from '@/components/imoveis/ImovelCard';
import WhatsAppButton from '@/components/common/WhatsAppButton';
import PageTransition from '@/components/motion/PageTransition';
import MotionSection from '@/components/motion/MotionSection';
import StaggerContainer, { StaggerItem } from '@/components/motion/StaggerContainer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { mockImoveis } from '@/data/mockData';
import heroBg from '@/assets/hero-bg.jpg';
import logo from '@/assets/logo.png';

const Home = () => {
  const navigate = useNavigate();

  const { data: featuredResult } = useQuery({
    queryKey: ['imoveis-featured'],
    queryFn: () => imoveisApi.getFeatured(),
  });

  const featuredImoveis = featuredResult?.data || [];

  const handleSearch = (filters: { cidade?: string; finalidade?: string; tipo?: string }) => {
    const params = new URLSearchParams();
    if (filters.cidade && filters.cidade !== 'all') params.append('cidade', filters.cidade);
    if (filters.finalidade && filters.finalidade !== 'all') params.append('finalidade', filters.finalidade);
    if (filters.tipo && filters.tipo !== 'all') params.append('tipo', filters.tipo);

    navigate(`/imoveis?${params.toString()}`);
  };



  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Header />

        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center pt-20">
          {/* Background Image */}
          <motion.div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${heroBg})` }}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" />

          {/* Content */}
          <div className="relative z-10 container mx-auto px-4 py-20 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-foreground mb-6">
                Encontre o Seu <span className="text-gradient-gold">Novo Lar</span>
              </h1>
            </motion.div>
            <motion.p
              className="text-lg md:text-xl font-semibold max-w-2xl mx-auto mb-12 text-[#C6A75E] drop-shadow-[0_0_8px_rgba(198,167,94,0.4)]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
            >
              A Arkhe Consultoria Imobiliária transforma sonhos em endereços.
              Descubra imóveis exclusivos com atendimento premium.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <SearchBar onSearch={handleSearch} />
            </motion.div>

            {/* Premium Divider */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 1, delay: 0.8 }}
              className="mt-16 mx-auto h-px w-32 bg-gradient-to-r from-transparent via-[#C6A75E] to-transparent shadow-[0_0_15px_rgba(198,167,94,0.5)]"
            />
          </div>
        </section>

        {/* Featured Properties */}
        <MotionSection className="py-20 bg-charcoal">
          <div className="container mx-auto px-4">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Imóveis em <span className="text-gradient-gold">Destaque</span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Seleção exclusiva dos melhores imóveis para você
              </p>
            </motion.div>

            <StaggerContainer className="flex flex-wrap justify-center gap-8" staggerDelay={0.15}>
              {featuredImoveis.map((imovel) => (
                <StaggerItem key={imovel.id} className="w-full sm:max-w-sm md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.33rem)]">
                  <ImovelCard imovel={imovel} />
                </StaggerItem>
              ))}
            </StaggerContainer>

            <motion.div
              className="text-center mt-12"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
            >
              <Link to="/imoveis">
                <Button variant="gold" size="lg" className="gap-2">
                  Ver Todos os Imóveis
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </MotionSection>

        {/* About Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <MotionSection direction="left" className="contents">
                <div>
                  <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                    Por que escolher a <span className="text-gradient-gold">Arkhe</span>?
                  </h2>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    Nossos sócios reúnem mais de uma década de experiência no mercado imobiliário.
                  </p>
                  <StaggerContainer className="space-y-4 mb-8" staggerDelay={0.1}>
                    {[
                      'Atendimento exclusivo e personalizado',
                      'Curadoria rigorosa de imóveis premium',
                      'Acompanhamento completo na negociação',
                      'Equipe de especialistas certificados',
                    ].map((item) => (
                      <StaggerItem key={item}>
                        <li className="flex items-center gap-3 text-foreground list-none">
                          <span className="h-2 w-2 rounded-full bg-primary" />
                          {item}
                        </li>
                      </StaggerItem>
                    ))}
                  </StaggerContainer>
                  <Link to="/sobre">
                    <Button variant="goldOutline" size="lg" className="gap-2">
                      Conheça Nossa História
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              </MotionSection>
              <MotionSection direction="right" className="relative h-full">
                <div className="flex flex-col items-center justify-center p-8 h-full rounded-2xl border border-[#C6A75E]/20 bg-gradient-to-br from-background/50 to-background/10 backdrop-blur-sm shadow-[0_0_30px_rgba(198,167,94,0.05)]">
                  <div className="flex items-center justify-center mb-6">
                    <img src={logo} alt="Arkhe Logo" className="w-24 h-auto object-contain drop-shadow-[0_0_15px_rgba(198,167,94,0.6)]" />
                  </div>
                  <h3 className="text-2xl font-serif font-semibold text-[#C6A75E] mb-4 text-center">
                    Exclusividade e<br />Sofisticação
                  </h3>
                  <div className="h-px w-16 bg-gradient-to-r from-transparent via-[#C6A75E] to-transparent mb-6" />
                  <p className="text-muted-foreground text-center">
                    Especialistas em criar conexões únicas entre propriedades extraordinárias e clientes exigentes.
                  </p>
                </div>
              </MotionSection>
            </div>
          </div>
        </section>

        <Footer />
        <WhatsAppButton />
      </div>
    </PageTransition>
  );
};

export default Home;

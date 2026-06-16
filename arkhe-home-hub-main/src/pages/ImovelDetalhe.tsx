import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Bed, Bath, Car, Maximize, MapPin, Calendar, MessageCircle, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/common/WhatsAppButton';
import PageTransition from '@/components/motion/PageTransition';
import MotionSection from '@/components/motion/MotionSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate, tipoLabels, finalidadeLabels, statusLabels, getWhatsAppUrl } from '@/lib/constants';
import { imoveisApi } from '@/api/imoveisApi';

const ImovelDetalhe = () => {
  const { id } = useParams<{ id: string }>();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (id) {
      imoveisApi.incrementViews(id);
    }
  }, [id]);

  const { data, isLoading } = useQuery({
    queryKey: ['imovel', id],
    queryFn: () => imoveisApi.getImovelById(id as string),
    enabled: !!id,
  });

  const imovel = data?.data;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-serif text-lg">Buscando detalhes do seu próximo imóvel...</p>
      </div>
    );
  }

  if (!imovel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <h1 className="text-2xl font-serif font-bold text-foreground mb-4">Imóvel não encontrado</h1>
          <Link to="/imoveis">
            <Button variant="gold">Voltar aos Imóveis</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const {
    titulo, descricao, tipo, bairro, cidade, valor, finalidade,
    imagens, status, quartos, banheiros, area, vagas, created_at,
  } = imovel;

  const handleWhatsAppClick = () => {
    console.log('Lead created for:', titulo);
    window.open(getWhatsAppUrl(undefined, titulo), '_blank');
  };

  const features = [
    { icon: Bed, value: quartos, label: 'Quartos' },
    { icon: Bath, value: banheiros, label: 'Banheiros' },
    { icon: Maximize, value: area ? `${area}m²` : null, label: 'Área' },
    { icon: Car, value: vagas, label: 'Vagas' },
  ].filter((f) => f.value);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="pt-24 pb-12">
          <div className="container mx-auto px-4">
            {/* Back Button */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Link to="/imoveis" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Voltar aos imóveis
              </Link>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Image Gallery */}
                <div className="space-y-4">
                  <motion.div
                    className="relative aspect-video rounded-xl overflow-hidden bg-secondary group"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                  >
                    {imagens.map((img, index) => (
                      <img
                        key={index}
                        src={img || '/placeholder.svg'}
                        alt={`${titulo} - Imagem ${index + 1}`}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-150 ease-in-out ${
                          index === currentImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        }`}
                      />
                    ))}
                    <div className="absolute top-4 left-4 flex gap-2 z-20">
                      <Badge className="bg-primary text-primary-foreground text-sm px-3 py-1 shadow-sm">
                        {finalidadeLabels[finalidade]}
                      </Badge>
                      <Badge variant="outline" className="bg-background/80 backdrop-blur-sm border-primary/30 text-foreground shadow-sm">
                        {statusLabels[status]}
                      </Badge>
                    </div>

                    {/* Navigation Arrows */}
                    {imagens.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : imagens.length - 1))}
                          className="absolute z-20 left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/80 backdrop-blur-sm text-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-lg"
                        >
                          <ChevronLeft className="h-6 w-6" />
                        </button>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev < imagens.length - 1 ? prev + 1 : 0))}
                          className="absolute z-20 right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/80 backdrop-blur-sm text-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-lg"
                        >
                          <ChevronRight className="h-6 w-6" />
                        </button>
                      </>
                    )}
                  </motion.div>
                </div>

                {/* Title & Location */}
                <MotionSection delay={0.1}>
                  <div>
                    <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">{titulo}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        <span>{bairro}, {cidade}</span>
                      </div>
                      <Badge variant="outline" className="border-primary/30 text-primary">
                        {tipoLabels[tipo]}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">Publicado em {formatDate(created_at)}</span>
                      </div>
                    </div>
                  </div>
                </MotionSection>

                {/* Features */}
                <MotionSection delay={0.2}>
                  <Card variant="glass">
                    <CardContent className="p-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {features.map(({ icon: Icon, value, label }, index) => (
                          <motion.div
                            key={label}
                            className="text-center"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <Icon className="h-8 w-8 text-primary mx-auto mb-2" />
                            <p className="text-xl font-bold text-foreground">{value}</p>
                            <p className="text-sm text-muted-foreground">{label}</p>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </MotionSection>

                {/* Description */}
                <MotionSection delay={0.3}>
                  <Card variant="default">
                    <CardHeader>
                      <CardTitle>Descrição</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed">{descricao}</p>
                    </CardContent>
                  </Card>
                </MotionSection>


              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <Card variant="gold" className="sticky top-28">
                    <CardContent className="p-6 space-y-6">
                      {/* Price */}
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-1">
                          {finalidade === 'venda' ? 'Valor de Venda' : 'Valor do Aluguel'}
                        </p>
                        <p className="text-3xl font-bold text-gradient-gold">
                          {formatCurrency(valor)}
                          {finalidade === 'aluguel' && <span className="text-lg font-normal text-muted-foreground">/mês</span>}
                        </p>
                      </div>

                      {/* CTA */}
                      <motion.div whileTap={{ scale: 0.97 }}>
                        <Button 
                          variant="whatsapp" 
                          size="xl" 
                          className="w-full gap-2"
                          onClick={handleWhatsAppClick}
                        >
                          <MessageCircle className="h-5 w-5" fill="currentColor" />
                          Tenho Interesse
                        </Button>
                      </motion.div>

                      {/* Contact Info */}
                      <div className="text-center text-sm text-muted-foreground">
                        <p>Atendimento de segunda a sábado</p>
                        <p>Das 9h às 18h</p>
                      </div>

                      {/* Agent Card */}
                      <div className="border-t border-border pt-6">
                        <p className="text-xs text-muted-foreground text-center mb-3">Corretor responsável</p>
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
                            <span className="text-primary font-semibold">AR</span>
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">Arkhe Consultoria</p>
                            <p className="text-sm text-muted-foreground">CRECI J 12.750</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
        <WhatsAppButton imovelTitulo={titulo} />
      </div>
    </PageTransition>
  );
};

export default ImovelDetalhe;

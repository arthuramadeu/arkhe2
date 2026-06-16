import { Award, Target, Eye, Heart, Users, Shield, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/common/WhatsAppButton';
import PageTransition from '@/components/motion/PageTransition';
import MotionSection from '@/components/motion/MotionSection';
import StaggerContainer, { StaggerItem } from '@/components/motion/StaggerContainer';
import { Card, CardContent } from '@/components/ui/card';

const Sobre = () => {
  const values = [
    { icon: Shield, title: 'Integridade', description: 'Atuamos com transparência e ética em todas as negociações.' },
    { icon: Star, title: 'Excelência', description: 'Buscamos a perfeição em cada detalhe do atendimento.' },
    { icon: Heart, title: 'Compromisso', description: 'Dedicação total à realização dos sonhos de nossos clientes.' },
    { icon: Users, title: 'Relacionamento', description: 'Construímos parcerias duradouras baseadas em confiança.' },
  ];



  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Header />

        {/* Hero */}
        <section className="pt-32 pb-20 bg-charcoal">
          <div className="container mx-auto px-4 text-center">
            <motion.h1
              className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Sobre a <span className="text-gradient-gold">Arkhe</span>
            </motion.h1>
            <motion.p
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Transformando o sonho da casa própria em realidade,
              com excelência e atendimento personalizado.
            </motion.p>
          </div>
        </section>

        {/* Story */}
        <section className="py-20 bg-background relative overflow-hidden">
          {/* Decorative Glows */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full mix-blend-screen filter blur-[120px] opacity-60 pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-[120px] opacity-40 pointer-events-none" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto">
              <MotionSection direction="up">
                {/* Efeito de Borda Animada (Bordado Mágico) */}
                <div className="relative rounded-2xl overflow-hidden p-[2px] hover:shadow-gold transition-shadow duration-500">
                  {/* O gradiente cônico vira o "feixe de luz" giratório */}
                  <div className="absolute top-1/2 left-1/2 w-[250%] h-[250%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0_260deg,hsl(var(--primary))_360deg)] animate-[spin_4s_linear_infinite]" />
                  
                  {/* Fundo interno para esconder o centro do gradiente, deixando só a borda */}
                  <div className="relative w-full h-full bg-charcoal/95 backdrop-blur-xl rounded-[14px] p-8 md:p-12 z-10 overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-gold" />
                    
                    <h2 className="text-3xl font-serif font-bold text-foreground mb-8 text-center relative z-10">
                      Nossa <span className="text-gradient-gold">História</span>
                    </h2>
                    <StaggerContainer className="space-y-6 text-muted-foreground leading-relaxed text-lg" staggerDelay={0.25}>
                      <StaggerItem>
                        <p>
                          A <strong className="text-gradient-gold font-semibold">Arkhe</strong> nasceu com o propósito de reunir solidez jurídica, sensibilidade comercial e visão estratégica na atuação imobiliária. Seu nome, de origem grega, remete à ideia de princípio, fundamento e base — conceito que traduz a forma como a empresa entende cada relação construída com seus clientes: com seriedade, confiança e estrutura consistente.
                        </p>
                      </StaggerItem>
                      <StaggerItem>
                        <p>
                          À frente da operação está Simone Pires, CEO da <strong className="text-gradient-gold font-semibold">Arkhe</strong>, profissional com mais de uma década de serviços prestados à corretagem de imóveis, cuja trajetória foi construída com dedicação, experiência prática e profundo compromisso com a excelência no atendimento. Sua atuação confere à empresa conhecimento de mercado, percepção apurada das necessidades do cliente e atenção permanente à qualidade das oportunidades apresentadas.
                        </p>
                      </StaggerItem>
                      <StaggerItem>
                        <p>
                          A <strong className="text-gradient-gold font-semibold">Arkhe</strong> conta também com a participação societária de Paulo Pires, advogado com mais de três décadas de atuação profissional e pós-graduado em Direito Imobiliário. Sua presença agrega à empresa uma base jurídica qualificada, especialmente relevante em negociações que exigem segurança documental, análise criteriosa e compreensão técnica das múltiplas nuances que envolvem o patrimônio imobiliário.
                        </p>
                      </StaggerItem>
                      <StaggerItem>
                        <p>
                          Mais do que intermediar negócios, a <strong className="text-gradient-gold font-semibold">Arkhe</strong> busca oferecer uma atuação pautada em confiança, clareza e responsabilidade. Cada imóvel e cada tratativa são conduzidos com olhar criterioso, valorizando não apenas o potencial econômico da operação, mas também a segurança e a tranquilidade de quem confia na empresa.
                        </p>
                      </StaggerItem>
                      <StaggerItem>
                        <p>
                          Com uma proposta que une experiência prática na corretagem, suporte técnico-jurídico e atendimento personalizado, a <strong className="text-gradient-gold font-semibold">Arkhe</strong> se posiciona como uma empresa comprometida com relações sólidas, negociações seguras e resultados construídos sobre fundamentos consistentes.
                        </p>
                      </StaggerItem>
                    </StaggerContainer>
                  </div>
                </div>
              </MotionSection>
            </div>
          </div>
        </section>

        {/* Mission, Vision, Values */}
        <MotionSection className="py-20 bg-charcoal">
          <div className="container mx-auto px-4">
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16" staggerDelay={0.15}>
              {[
                { icon: Target, title: 'Missão', text: 'Transformar a busca pelo imóvel ideal em uma experiência excepcional, oferecendo atendimento premium e soluções personalizadas.' },
                { icon: Eye, title: 'Visão', text: 'Ser reconhecida como a consultoria imobiliária de referência no Brasil, sinônimo de excelência e inovação no mercado de luxo.' },
                { icon: Award, title: 'Valores', text: 'Integridade, excelência, compromisso com o cliente e construção de relacionamentos duradouros baseados em confiança.' },
              ].map((item) => (
                <StaggerItem key={item.title}>
                  <Card variant="glass" className="p-8 text-center hover:shadow-gold transition-shadow duration-300">
                    <item.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-serif font-bold text-foreground mb-3">{item.title}</h3>
                    <p className="text-muted-foreground">{item.text}</p>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerContainer>

            <motion.h3
              className="text-2xl font-serif font-bold text-foreground text-center mb-8"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              Nossos <span className="text-gradient-gold">Valores</span>
            </motion.h3>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" staggerDelay={0.1}>
              {values.map(({ icon: Icon, title, description }) => (
                <StaggerItem key={title}>
                  <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                    <Card variant="default" className="p-6 text-center hover:shadow-gold transition-shadow duration-300">
                      <Icon className="h-10 w-10 text-primary mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-foreground mb-2">{title}</h4>
                      <p className="text-sm text-muted-foreground">{description}</p>
                    </Card>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </MotionSection>

        {/* CTA */}
        <MotionSection className="py-20 bg-background">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-serif font-bold text-foreground mb-4">
              Pronto para encontrar seu <span className="text-gradient-gold">novo lar</span>?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Entre em contato conosco e descubra como podemos ajudá-lo a encontrar o imóvel perfeito.
            </p>
          </div>
        </MotionSection>

        <Footer />
        <WhatsAppButton />
      </div>
    </PageTransition>
  );
};

export default Sobre;

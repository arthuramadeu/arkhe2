import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { imoveisApi } from '@/api/imoveisApi';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SearchBar from '@/components/search/SearchBar';
import ImovelCard from '@/components/imoveis/ImovelCard';
import WhatsAppButton from '@/components/common/WhatsAppButton';
import PageTransition from '@/components/motion/PageTransition';
import StaggerContainer, { StaggerItem } from '@/components/motion/StaggerContainer';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { mockImoveis } from '@/data/mockData';
import { Imovel } from '@/types';

const Imoveis = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState<{ cidade?: string; finalidade?: string; tipo?: string }>({
    cidade: searchParams.get('cidade') || undefined,
    finalidade: searchParams.get('finalidade') || undefined,
    tipo: searchParams.get('tipo') || undefined,
  });

  useEffect(() => {
    setFilters({
      cidade: searchParams.get('cidade') || undefined,
      finalidade: searchParams.get('finalidade') || undefined,
      tipo: searchParams.get('tipo') || undefined,
    });
  }, [searchParams]);

  const [sortBy, setSortBy] = useState<string>('recent');

  const { data: searchResult, isLoading } = useQuery({
    queryKey: ['imoveis-search', filters],
    queryFn: () => imoveisApi.searchImoveis(filters),
  });

  const rawImoveis = searchResult?.data || [];

  const imoveis = useMemo(() => {
    let sorted = [...rawImoveis];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => (a.valor || 0) - (b.valor || 0));
        break;
      case 'price-desc':
        sorted.sort((a, b) => (b.valor || 0) - (a.valor || 0));
        break;
      case 'recent':
      default:
        sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return sorted;
  }, [rawImoveis, sortBy]);

  const handleSearch = (newFilters: { cidade?: string; finalidade?: string; tipo?: string }) => {
    const params = new URLSearchParams();
    if (newFilters.cidade && newFilters.cidade !== 'all') params.append('cidade', newFilters.cidade);
    if (newFilters.finalidade && newFilters.finalidade !== 'all') params.append('finalidade', newFilters.finalidade);
    if (newFilters.tipo && newFilters.tipo !== 'all') params.append('tipo', newFilters.tipo);
    
    navigate(`/imoveis?${params.toString()}`);
  };

  const handleSort = (value: string) => {
    setSortBy(value);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Header />

        {/* Hero */}
        <section className="pt-32 pb-12 bg-charcoal">
          <div className="container mx-auto px-4">
            <motion.h1
              className="text-3xl md:text-4xl font-serif font-bold text-foreground text-center mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Nossos <span className="text-gradient-gold">Imóveis</span>
            </motion.h1>
            <SearchBar onSearch={handleSearch} compact />
          </div>
        </section>

        {/* Results */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <motion.div
              className="flex flex-wrap items-center justify-between gap-4 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-muted-foreground">
                <span className="text-foreground font-semibold">{imoveis.length}</span> imóveis encontrados
              </p>
              <Select value={sortBy} onValueChange={handleSort}>
                <SelectTrigger className="w-48 bg-secondary border-border">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Mais Recentes</SelectItem>
                  <SelectItem value="price-asc">Menor Preço</SelectItem>
                  <SelectItem value="price-desc">Maior Preço</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>

            {isLoading ? (
              <div className="py-20 flex flex-col justify-center items-center text-muted-foreground gap-4">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p>Buscando propriedades extraordinárias...</p>
              </div>
            ) : imoveis.length > 0 ? (
              <StaggerContainer key={imoveis.map(i => i.id).join('-')} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" staggerDelay={0.1}>
                {imoveis.map((imovel) => (
                  <StaggerItem key={imovel.id}>
                    <ImovelCard imovel={imovel} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <motion.div
                className="text-center py-20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <p className="text-muted-foreground text-lg">Nenhum imóvel encontrado com os filtros selecionados.</p>
              </motion.div>
            )}
          </div>
        </section>

        <Footer />
        <WhatsAppButton />
      </div>
    </PageTransition>
  );
};

export default Imoveis;

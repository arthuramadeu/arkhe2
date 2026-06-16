import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cidadesRJ, getBairrosPorCidade, cidadeTemBairrosPredefinidos } from '@/data/locationsRJ';

interface SearchFilters {
  cidade?: string;
  finalidade?: string;
  tipo?: string;
}

interface SearchBarProps {
  onSearch: (filters: SearchFilters) => void;
  compact?: boolean;
}


const SearchBar = ({ onSearch, compact = false }: SearchBarProps) => {
  const [cidade, setCidade] = useState<string>('');
  const [finalidade, setFinalidade] = useState<string>('');
  const [tipo, setTipo] = useState<string>('');

  const handleCidadeChange = (value: string) => {
    setCidade(value);
  };

  const handleSearch = () => {
    onSearch({
      cidade: cidade || undefined,
      finalidade: finalidade || undefined,
      tipo: tipo || undefined,
    });
  };

  if (compact) {
    return (
      <motion.div
        className="flex flex-wrap gap-3 items-center bg-card/80 backdrop-blur-md p-4 rounded-lg border border-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Select value={cidade} onValueChange={handleCidadeChange}>
          <SelectTrigger className="w-40 bg-secondary border-border focus:ring-primary/50 focus:border-primary/50 transition-all duration-300">
            <SelectValue placeholder="Cidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {cidadesRJ.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={finalidade} onValueChange={setFinalidade}>
          <SelectTrigger className="w-32 bg-secondary border-border focus:ring-primary/50 focus:border-primary/50 transition-all duration-300">
            <SelectValue placeholder="Finalidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="venda">Comprar</SelectItem>
            <SelectItem value="aluguel">Alugar</SelectItem>
          </SelectContent>
        </Select>

        <Select value={tipo} onValueChange={setTipo}>
          <SelectTrigger className="w-32 bg-secondary border-border focus:ring-primary/50 focus:border-primary/50 transition-all duration-300">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="casa">Casa</SelectItem>
            <SelectItem value="apartamento">Apartamento</SelectItem>
            <SelectItem value="comercial">Comercial</SelectItem>
            <SelectItem value="terreno">Terreno</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="gold" onClick={handleSearch} className="gap-2">
          <Search className="h-4 w-4" />
          Buscar
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <motion.div
        className="glass-card p-6 md:p-8 rounded-2xl"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <h3 className="text-lg font-serif font-semibold text-foreground mb-6 text-center">
          Encontre o imóvel dos seus sonhos no Rio de Janeiro
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Select value={cidade} onValueChange={handleCidadeChange}>
            <SelectTrigger className="h-12 bg-secondary border-border text-foreground focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-300">
              <SelectValue placeholder="Cidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as cidades</SelectItem>
              {cidadesRJ.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={finalidade} onValueChange={setFinalidade}>
            <SelectTrigger className="h-12 bg-secondary border-border text-foreground focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-300">
              <SelectValue placeholder="Finalidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Comprar ou Alugar</SelectItem>
              <SelectItem value="venda">Comprar</SelectItem>
              <SelectItem value="aluguel">Alugar</SelectItem>
            </SelectContent>
          </Select>

          <Select value={tipo} onValueChange={setTipo}>
            <SelectTrigger className="h-12 bg-secondary border-border text-foreground focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-300">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tipos</SelectItem>
              <SelectItem value="casa">Casa</SelectItem>
              <SelectItem value="apartamento">Apartamento</SelectItem>
              <SelectItem value="comercial">Comercial</SelectItem>
              <SelectItem value="terreno">Terreno</SelectItem>
            </SelectContent>
          </Select>

          <motion.div whileTap={{ scale: 0.97 }}>
            <Button 
              variant="hero" 
              size="xl"
              onClick={handleSearch} 
              className="gap-2 h-12 w-full"
            >
              <Search className="h-5 w-5" />
              Buscar Imóveis
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default SearchBar;

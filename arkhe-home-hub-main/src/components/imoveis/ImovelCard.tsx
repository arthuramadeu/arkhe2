import { useNavigate } from 'react-router-dom';
import { Bed, Bath, Car, Maximize, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Imovel } from '@/types';
import { formatCurrency, tipoLabels, finalidadeLabels } from '@/lib/constants';

interface ImovelCardProps {
  imovel: Imovel;
}

const ImovelCard = ({ imovel }: ImovelCardProps) => {
  const navigate = useNavigate();
  const {
    id,
    titulo,
    tipo,
    bairro,
    cidade,
    valor,
    finalidade,
    imagens,
    quartos,
    banheiros,
    area,
    vagas,
    destaque,
  } = imovel;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <Card onClick={() => navigate(`/imovel/${id}`)} variant="elevated" className="group overflow-hidden hover:shadow-elevated transition-all duration-500 cursor-pointer">
        {/* Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <motion.img
            src={imagens?.[0] || '/placeholder.svg'}
            alt={titulo}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
          
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Gold border glow on hover */}
          <div className="absolute inset-0 border-2 border-primary/0 group-hover:border-primary/30 transition-all duration-500 rounded-t-lg" />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className="bg-primary text-primary-foreground font-semibold">
              {finalidadeLabels[finalidade]}
            </Badge>
            {destaque && (
              <Badge className="bg-secondary text-secondary-foreground">
                Destaque
              </Badge>
            )}
          </div>

          {/* Price Tag */}
          <div className="absolute bottom-3 left-3">
            <div className="bg-gradient-gold px-4 py-2 rounded-lg shadow-lg">
              <p className="text-primary-foreground font-bold text-lg">
                {formatCurrency(valor)}
                {finalidade === 'aluguel' && <span className="text-sm font-normal">/mês</span>}
              </p>
            </div>
          </div>
        </div>

        <CardContent className="p-5">
          {/* Title & Location */}
          <h3 className="font-serif font-semibold text-lg text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
            {titulo}
          </h3>
          
          <div className="flex items-center gap-1 text-muted-foreground text-sm mb-4">
            <MapPin className="h-4 w-4 text-primary" />
            <span>{bairro}, {cidade}</span>
          </div>

          {/* Type Badge */}
          <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
            {tipoLabels[tipo]}
          </Badge>

          {/* Features */}
          <div className="flex items-center gap-4 text-muted-foreground text-sm">
            {quartos && (
              <div className="flex items-center gap-1.5">
                <Bed className="h-4 w-4" />
                <span>{quartos}</span>
              </div>
            )}
            {banheiros && (
              <div className="flex items-center gap-1.5">
                <Bath className="h-4 w-4" />
                <span>{banheiros}</span>
              </div>
            )}
            {area && (
              <div className="flex items-center gap-1.5">
                <Maximize className="h-4 w-4" />
                <span>{area}m²</span>
              </div>
            )}
            {vagas && (
              <div className="flex items-center gap-1.5">
                <Car className="h-4 w-4" />
                <span>{vagas}</span>
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="block mt-4">
            <Button variant="goldOutline" className="w-full">
              Ver Detalhes
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ImovelCard;

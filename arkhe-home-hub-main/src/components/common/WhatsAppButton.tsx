import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/constants';

interface WhatsAppButtonProps {
  imovelTitulo?: string;
  className?: string;
}

const WhatsAppButton = ({ imovelTitulo, className = '' }: WhatsAppButtonProps) => {
  const handleClick = () => {
    // In a real app, this would create a lead in the database
    console.log('Lead created:', { imovelTitulo, origem: imovelTitulo ? 'detalhe' : 'home' });
    window.open(getWhatsAppUrl(undefined, imovelTitulo), '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className={`fixed bottom-6 right-6 z-50 bg-whatsapp hover:bg-whatsapp-hover text-foreground p-4 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 animate-pulse-gold ${className}`}
      aria-label="Contato via WhatsApp"
    >
      <MessageCircle className="h-7 w-7" fill="currentColor" />
    </button>
  );
};

export default WhatsAppButton;

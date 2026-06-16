export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatDate = (dateString: string): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
};

export const formatDateTime = (dateString: string): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};

export const tipoLabels: Record<string, string> = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  terreno: 'Terreno',
  comercial: 'Comercial',
};

export const finalidadeLabels: Record<string, string> = {
  venda: 'Venda',
  aluguel: 'Aluguel',
};

export const statusLabels: Record<string, string> = {
  disponivel: 'Disponível',
  vendido: 'Vendido',
  alugado: 'Alugado',
};

export const WHATSAPP_NUMBER = '5521995826243';
export const WHATSAPP_MESSAGE = 'Olá, tenho interesse em um imóvel da Arkhe Consultoria Imobiliária.';

export const getWhatsAppUrl = (message?: string, imovelTitulo?: string): string => {
  let finalMessage = message || WHATSAPP_MESSAGE;
  if (imovelTitulo) {
    finalMessage = `Olá, tenho interesse no imóvel: ${imovelTitulo}`;
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(finalMessage)}`;
};

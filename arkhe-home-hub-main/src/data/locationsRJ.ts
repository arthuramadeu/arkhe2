// Cidades do Estado do Rio de Janeiro
export const cidadesRJ = [
  'Angra dos Reis',
  'Araruama',
  'Barra do Piraí',
  'Barra Mansa',
  'Belford Roxo',
  'Cabo Frio',
  'Cachoeiras de Macacu',
  'Campos dos Goytacazes',
  'Casimiro de Abreu',
  'Duque de Caxias',
  'Guapimirim',
  'Iguaba Grande',
  'Itaboraí',
  'Itaguaí',
  'Itaperuna',
  'Macaé',
  'Magé',
  'Mangaratiba',
  'Maricá',
  'Mesquita',
  'Miguel Pereira',
  'Nilópolis',
  'Niterói',
  'Nova Friburgo',
  'Nova Iguaçu',
  'Paraty',
  'Petrópolis',
  'Queimados',
  'Resende',
  'Rio Bonito',
  'Rio das Ostras',
  'Rio de Janeiro',
  'São Gonçalo',
  'São João de Meriti',
  'São Pedro da Aldeia',
  'Saquarema',
  'Seropédica',
  'Teresópolis',
  'Três Rios',
  'Valença',
  'Volta Redonda',
];

// Bairros do Rio de Janeiro (cidade)
export const bairrosRioDeJaneiro = [
  'Barra da Tijuca',
  'Botafogo',
  'Catete',
  'Centro',
  'Copacabana',
  'Cosme Velho',
  'Flamengo',
  'Gávea',
  'Glória',
  'Humaitá',
  'Ipanema',
  'Jardim Botânico',
  'Joá',
  'Lagoa',
  'Laranjeiras',
  'Leblon',
  'Leme',
  'Méier',
  'Recreio dos Bandeirantes',
  'Santa Teresa',
  'São Conrado',
  'Tijuca',
  'Urca',
  'Vila Isabel',
];

// Bairros de Niterói
export const bairrosNiteroi = [
  'Boa Viagem',
  'Centro',
  'Charitas',
  'Icaraí',
  'Ingá',
  'Itaipu',
  'Itacoatiara',
  'Jurujuba',
  'Piratininga',
  'Santa Rosa',
  'São Francisco',
];

// Bairros de Petrópolis
export const bairrosPetropolis = [
  'Centro',
  'Corrêas',
  'Itaipava',
  'Mosela',
  'Quitandinha',
  'Retiro',
  'Valparaíso',
];

// Bairros de Teresópolis
export const bairrosTeresopolis = [
  'Alto',
  'Barra do Imbuí',
  'Centro',
  'Granja Guarani',
  'Várzea',
];

// Função para obter bairros por cidade
export const getBairrosPorCidade = (cidade: string): string[] => {
  switch (cidade) {
    case 'Rio de Janeiro':
      return bairrosRioDeJaneiro;
    case 'Niterói':
      return bairrosNiteroi;
    case 'Petrópolis':
      return bairrosPetropolis;
    case 'Teresópolis':
      return bairrosTeresopolis;
    default:
      return [];
  }
};

// Verifica se cidade tem bairros predefinidos
export const cidadeTemBairrosPredefinidos = (cidade: string): boolean => {
  return ['Rio de Janeiro', 'Niterói', 'Petrópolis', 'Teresópolis'].includes(cidade);
};

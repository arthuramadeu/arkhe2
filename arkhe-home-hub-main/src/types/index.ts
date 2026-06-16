export interface Imovel {
  id: string;
  titulo: string;
  descricao: string;
  tipo: 'casa' | 'apartamento' | 'terreno' | 'comercial';
  bairro: string;
  cidade: string;
  valor: number;
  finalidade: 'venda' | 'aluguel';
  imagens: string[];
  status: 'disponivel' | 'vendido' | 'alugado';
  quartos?: number;
  banheiros?: number;
  area?: number;
  vagas?: number;
  destaque?: boolean;
  visualizacoes?: number;
  created_at: string;
  updated_at: string;
}

export interface Favorito {
  id: string;
  user_id: string;
  imovel_id: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

export type TipoImovel = Imovel['tipo'];
export type FinalidadeImovel = Imovel['finalidade'];
export type StatusImovel = Imovel['status'];

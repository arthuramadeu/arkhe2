import { supabase } from '@/integrations/supabase/client';
import { Imovel } from '@/types';

export const imoveisApi = {
    // Busca Pública estrita (Sem fallback de mock)
    async getImovelById(id: string) {
        try {
            const { data, error } = await supabase.from('imoveis').select('*').eq('id', id).single();
            if (error) throw error;
            return { data: data as Imovel, error: null };
        } catch (error) {
            console.error(error);
            return { data: null, error: 'Imóvel não encontrado ou falha de conexão.' };
        }
    },

    async incrementViews(id: string) {
        try {
            await supabase.rpc('increment_imovel_views', { imovel_id: id });
        } catch (error) {
            console.error("Erro ao incrementar visualizações:", error);
        }
    },

    async searchImoveis(filters: { cidade?: string; bairro?: string; finalidade?: string; tipo?: string }) {
        try {
            let query = supabase.from('imoveis').select('*').order('created_at', { ascending: false });
            if (filters.cidade && filters.cidade !== 'all') query = query.eq('cidade', filters.cidade);
            if (filters.bairro && filters.bairro !== 'all') query = query.eq('bairro', filters.bairro);
            if (filters.finalidade && filters.finalidade !== 'all') query = query.eq('finalidade', filters.finalidade);
            if (filters.tipo && filters.tipo !== 'all') query = query.eq('tipo', filters.tipo);

            const { data, error } = await query;
            if (error) throw error;
            return { data: (data || []) as Imovel[], error: null };
        } catch (error) {
            console.error(error);
            return { data: [], error: 'Falha ao buscar imóveis reais.' };
        }
    },

    async getFeatured() {
        try {
            const { data, error } = await supabase.from('imoveis').select('*').eq('destaque', true).order('created_at', { ascending: false }).limit(6);
            if (error) throw error;
            return { data: (data || []) as Imovel[], error: null };
        } catch (error) {
            console.error(error);
            return { data: [], error: 'Falha ao buscar destaques reais.' };
        }
    },

    async countFeatured() {
        try {
            const { count, error } = await supabase.from('imoveis').select('*', { count: 'exact', head: true }).eq('destaque', true);
            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error("Erro ao contar destaques:", error);
            return 0;
        }
    },

    async getFavoritosCount() {
        try {
            const { count, error } = await supabase.from('favoritos').select('*', { count: 'exact', head: true });
            if (error) throw error;
            return count || 0;
        } catch (error) {
            console.error("Erro ao contar favoritos:", error);
            return 0;
        }
    },

    // CRUD Admin Layer
    async getImoveis() {
        const { data, error } = await supabase.from('imoveis').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return data as Imovel[];
    },

    async createImovel(imovel: Omit<Imovel, 'id' | 'created_at' | 'updated_at'>) {
        const { data, error } = await supabase.from('imoveis').insert(imovel).select().single();
        if (error) throw error;
        return data as Imovel;
    },

    async updateImovel(id: string, imovel: Partial<Imovel>) {
        const { data, error } = await supabase.from('imoveis').update(imovel).eq('id', id).select().single();
        if (error) throw error;
        return data as Imovel;
    },

    async deleteImovel(id: string) {
        console.log("Tentando excluir imóvel com ID:", id);
        const { data, error } = await supabase.from('imoveis').delete().eq('id', id).select();
        
        if (error) {
            console.error("Erro interno do Supabase na Exclusão:", error);
            throw error;
        }

        // Se RLS bloqueou a exclusão, `data` será vazio, mas `error` será nulo.
        if (!data || data.length === 0) {
            console.error("Aviso: Supabase RLS bloqueou a exclusão. Nenhuma linha foi apagada!");
            throw new Error('Falha de permissão (RLS) ao remover o imóvel.');
        }

        console.log("Imóvel excluído com sucesso do banco:", data);
        return true;
    },

    async uploadImage(file: File): Promise<string> {
        // Gera&#x00E7;&#x00E3;o de nome &#x00FA;nico seguro criptograficamente
        const uniqueId = crypto.randomUUID();
        const fileExt = file.name.split('.').pop() || 'jpg';
        const fileName = `${uniqueId}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
            .from('imoveis-imagens')
            .upload(fileName, file, { cacheControl: '3600', upsert: false });

        if (uploadError) {
            console.error('Falha no upload pro Supabase Storage, erro:', uploadError);
            throw uploadError;
        }

        const { data } = supabase.storage
            .from('imoveis-imagens')
            .getPublicUrl(fileName);

        return data.publicUrl;
    }
};

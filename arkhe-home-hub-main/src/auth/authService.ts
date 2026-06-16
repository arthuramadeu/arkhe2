import { supabase } from '@/integrations/supabase/client';
import { loginSchema, sanitizeInput } from '@/utils/validation';

// Camada 2: Proteção de Rate Limiting (em memória para o frontend)
const failedAttempts = new Map<string, { count: number; timestamp: number }>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutos

export const authService = {
    async login(emailOrUsernameRaw: string, passwordRaw: string) {
        try {
            // Camada 1: Sanitização
            const emailOrUsername = sanitizeInput(emailOrUsernameRaw);
            const password = sanitizeInput(passwordRaw);

            // Camada 1: Validação
            const validated = loginSchema.parse({ email: emailOrUsername, password });

            // Camada 2: Check Rate Limit
            const attempt = failedAttempts.get(validated.email);
            if (attempt && attempt.count >= MAX_ATTEMPTS) {
                if (Date.now() - attempt.timestamp < LOCKOUT_MS) {
                    throw new Error('Conta temporariamente bloqueada por muitas tentativas. Tente mais tarde.');
                } else {
                    failedAttempts.delete(validated.email); // Reset after lockout
                }
            }


            // Camada 3: Estrutura de Auth Segura do Supabase
            const { data, error } = await supabase.auth.signInWithPassword({
                email: validated.email,
                password: validated.password,
            });

            if (error) {
                const currentCount = failedAttempts.get(validated.email)?.count || 0;
                failedAttempts.set(validated.email, { count: currentCount + 1, timestamp: Date.now() });
                throw new Error(error.message); // Exibe o erro real do Supabase
            }

            failedAttempts.delete(validated.email);
            return { user: data.user, error: null };
        } catch (error: any) {
            return { user: null, error: error.message || 'Erro interno de autenticação.' };
        }
    },

    async logout() {
        await supabase.auth.signOut();
    }
};

import { z } from 'zod';

// Camada 1: Validação de inputs
export const loginSchema = z.object({
    email: z.string().min(3, 'Identificação inválida.'),
    password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres.'),
});

export const searchSchema = z.object({
    q: z.string().max(100).optional(),
});

// Camada 1: Sanitização contra XSS
export const sanitizeInput = (input: string): string => {
    if (!input) return '';
    return input.replace(/[<>&"']/g, function (match) {
        const escapeMap: Record<string, string> = {
            '<': '&lt;',
            '>': '&gt;',
            '&': '&amp;',
            '"': '&quot;',
            "'": '&#x27;'
        };
        return escapeMap[match];
    });
};

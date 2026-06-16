import { describe, it, expect } from 'vitest';
import { loginSchema, sanitizeInput } from './validation';

describe('Validation Layer 1 Security', () => {
    it('should validate secure credentials correctly', () => {
        const valid = loginSchema.safeParse({ email: 'paulopires', password: '1paulopires2' });
        expect(valid.success).toBe(true);
    });

    it('should reject invalid credentials', () => {
        const invalidShort = loginSchema.safeParse({ email: 'a', password: '123' });
        expect(invalidShort.success).toBe(false);
    });

    it('should sanitize HTML inputs to prevent basic XSS', () => {
        const malicious = '<script>alert("xss")</script>';
        const sanitized = sanitizeInput(malicious);
        expect(sanitized).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    });
});

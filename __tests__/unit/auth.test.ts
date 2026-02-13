import { describe, it, expect } from 'vitest';
import { verifyCredentials } from '@/lib/auth';

describe('Auth Utilities', () => {
    describe('verifyCredentials', () => {
        it('should return true for valid credentials', () => {
            // Mock environment variables
            process.env.ADMIN_USERNAME = 'admin';
            process.env.ADMIN_PASSWORD = 'admin123';

            const result = verifyCredentials('admin', 'admin123');

            expect(result).toBe(true);
        });

        it('should return false for invalid username', () => {
            process.env.ADMIN_USERNAME = 'admin';
            process.env.ADMIN_PASSWORD = 'admin123';

            const result = verifyCredentials('wronguser', 'admin123');

            expect(result).toBe(false);
        });

        it('should return false for invalid password', () => {
            process.env.ADMIN_USERNAME = 'admin';
            process.env.ADMIN_PASSWORD = 'admin123';

            const result = verifyCredentials('admin', 'wrongpassword');

            expect(result).toBe(false);
        });

        it('should return false for empty credentials', () => {
            process.env.ADMIN_USERNAME = 'admin';
            process.env.ADMIN_PASSWORD = 'admin123';

            const result = verifyCredentials('', '');

            expect(result).toBe(false);
        });

        it('should be case-sensitive', () => {
            process.env.ADMIN_USERNAME = 'admin';
            process.env.ADMIN_PASSWORD = 'admin123';

            const result = verifyCredentials('Admin', 'admin123');

            expect(result).toBe(false);
        });
    });
});

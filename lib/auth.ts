import { cookies } from 'next/headers';

export interface AdminSession {
    username: string;
    loginTime: number;
}

import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db/mongodb';
import Admin from '@/models/Admin';

// Simple authentication - credentials from env (fallback)
export const ADMIN_CREDENTIALS = {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
};

const SESSION_COOKIE_NAME = 'admin_session';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Verify admin credentials
 */
export async function verifyCredentials(username: string, password: string): Promise<boolean> {
    try {
        await connectDB();

        // 1. Check if admin exists in DB
        const admin = await Admin.findOne({ username });

        if (admin) {
            // 2. Verify password with hash
            return await bcrypt.compare(password, admin.passwordHash);
        }

        // 3. Fallback / Migration: If no admin in DB, check env credentials
        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            // Auto-migrate: Create admin in DB with hashed password
            console.log('✨ First login detected. Migrating admin credentials to Database...');
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt);

            await Admin.create({
                username,
                passwordHash,
            });
            console.log('✅ Admin credentials migrated successfully.');

            return true;
        }

        return false;
    } catch (error) {
        console.error('Auth verification error:', error);
        return false;
    }
}

/**
 * Create admin session
 */
export async function createSession(username: string): Promise<void> {
    const session: AdminSession = {
        username,
        loginTime: Date.now(),
    };

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, JSON.stringify(session), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: SESSION_DURATION / 1000,
        path: '/',
    });
}

/**
 * Get current admin session
 */
export async function getSession(): Promise<AdminSession | null> {
    try {
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

        if (!sessionCookie?.value) {
            return null;
        }

        const session: AdminSession = JSON.parse(sessionCookie.value);

        // Check if session expired
        if (Date.now() - session.loginTime > SESSION_DURATION) {
            await destroySession();
            return null;
        }

        return session;
    } catch (error) {
        console.error('Error getting session:', error);
        return null;
    }
}

/**
 * Destroy admin session
 */
export async function destroySession(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Check if user is authenticated (for use in Server Components)
 */
export async function isAuthenticated(): Promise<boolean> {
    const session = await getSession();
    return session !== null;
}

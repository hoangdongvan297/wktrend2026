import { cookies } from 'next/headers';

export interface AdminSession {
    username: string;
    loginTime: number;
}

// Simple authentication - credentials from env
export const ADMIN_CREDENTIALS = {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
};

const SESSION_COOKIE_NAME = 'admin_session';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Verify admin credentials
 */
export function verifyCredentials(username: string, password: string): boolean {
    return (
        username === ADMIN_CREDENTIALS.username &&
        password === ADMIN_CREDENTIALS.password
    );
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

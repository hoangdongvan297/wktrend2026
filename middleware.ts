import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check if accessing admin routes
    if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
        const sessionCookie = request.cookies.get('admin_session');

        if (!sessionCookie) {
            // Redirect to login if not authenticated
            const loginUrl = new URL('/admin/login', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            return NextResponse.redirect(loginUrl);
        }

        try {
            const session = JSON.parse(sessionCookie.value);
            const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

            // Check if session expired
            if (Date.now() - session.loginTime > SESSION_DURATION) {
                const loginUrl = new URL('/admin/login', request.url);
                loginUrl.searchParams.set('redirect', pathname);
                loginUrl.searchParams.set('expired', 'true');
                return NextResponse.redirect(loginUrl);
            }
        } catch (error) {
            // Invalid session cookie
            const loginUrl = new URL('/admin/login', request.url);
            return NextResponse.redirect(loginUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/admin/:path*',
};

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const { pathname } = request.nextUrl;

    console.log(`[Middleware] Path: ${pathname}, Token: ${token ? 'exists' : 'missing'}`);

    // Handle root path
    if (pathname === "/") {
        if (token) {
            console.log(`[Middleware] Redirecting authenticated user from / to /dashboard`);
            return NextResponse.redirect(new URL("/dashboard", request.url));
        } else {
            console.log(`[Middleware] Redirecting unauthenticated user from / to /login`);
            return NextResponse.redirect(new URL("/login", request.url));
        }
    }

    // Public paths that logged-in users shouldn't access
    const authPaths = ["/login", "/register", "/forgot-password", "/verify-account"];

    // Protected paths that require authentication
    const protectedPaths = ["/dashboard"];

    const isAuthPath = authPaths.some(path => pathname.startsWith(path));
    const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));

    // If user is authenticated and tries to access auth pages, redirect to dashboard
    if (token && isAuthPath) {
        console.log(`[Middleware] Redirecting authenticated user from ${pathname} to /dashboard`);
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // If user is NOT authenticated and tries to access protected pages, redirect to login
    if (!token && isProtectedPath) {
        console.log(`[Middleware] Redirecting unauthenticated user from ${pathname} to /login`);
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};

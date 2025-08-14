import NextAuth from 'next-auth';
import { authConfig } from 'app/auth.config';
import { NextRequest, NextResponse } from 'next/server';
import { isProtectedApiRoute, authenticateRequest, createAuthErrorResponse } from './lib/auth';

// NextAuth middleware for user authentication
const nextAuth = NextAuth(authConfig).auth;

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Handle API route authentication
  if (pathname.startsWith('/api/')) {
    const routeConfig = isProtectedApiRoute(pathname);
    
    // Skip authentication for public routes
    if (!routeConfig.protected) {
      return NextResponse.next();
    }

    // Handle method-specific authentication logic
    const method = request.method;
    
    // Check if this is a public POST route
    const isPublicPostRoute = method === 'POST' && (
      pathname === '/api/contact' ||
      pathname === '/api/newsletter' || 
      pathname === '/api/workshop'
    );

    if (isPublicPostRoute) {
      return NextResponse.next();
    }

    // Determine the correct token type and auth settings based on method
    let tokenType = routeConfig.tokenType;
    let allowQuery = routeConfig.allowQuery || false;

    // Override for DELETE operations on data endpoints
    if (method === 'DELETE' && pathname.match(/^\/api\/(contact|newsletter|workshop)/)) {
      tokenType = 'delete';
      allowQuery = true;
    }

    // Authenticate protected API routes
    if (tokenType) {
      const authResult = authenticateRequest(
        request, 
        tokenType,
        allowQuery
      );

      if (!authResult.success) {
        console.warn(`[MIDDLEWARE] Authentication failed for ${method} ${pathname}: ${authResult.error}`);
        return createAuthErrorResponse(authResult);
      }

      console.log(`[MIDDLEWARE] Authentication successful for ${method} ${pathname} (${tokenType} token)`);
    }

    return NextResponse.next();
  }

  // Use NextAuth for all other routes
  return nextAuth(request as any);
}

export const config = {
  // https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
  matcher: ['/((?!_next/static|_next/image|.*\\.png$).*)'],
};

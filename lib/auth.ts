import { NextRequest, NextResponse } from 'next/server';

// Types for authentication
export type AuthResult = {
  success: boolean;
  error?: string;
  statusCode?: number;
};

export type TokenType = 'developer' | 'delete';

// Environment variable validation
export function validateAuthEnvironment(): { isValid: boolean; missingVars: string[] } {
  const requiredVars = ['DEVELOPER_TOKEN', 'DELETE_TOKEN'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  return {
    isValid: missingVars.length === 0,
    missingVars
  };
}

// Extract token from Authorization header or query parameter
export function extractToken(request: NextRequest, allowQuery = false): string | null {
  // Try Authorization header first (Bearer token)
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }

  // Try query parameter if allowed (for DELETE operations)
  if (allowQuery) {
    const searchParams = request.nextUrl.searchParams;
    const apiKey = searchParams.get('apiKey');
    if (apiKey) {
      return apiKey.trim();
    }
  }

  return null;
}

// Validate token against environment variable
export function validateToken(token: string, tokenType: TokenType): AuthResult {
  const envValidation = validateAuthEnvironment();
  
  if (!envValidation.isValid) {
    console.error(`[AUTH] Missing environment variables: ${envValidation.missingVars.join(', ')}`);
    return {
      success: false,
      error: 'Server authentication not configured',
      statusCode: 500
    };
  }

  const expectedToken = tokenType === 'developer' 
    ? process.env.DEVELOPER_TOKEN 
    : process.env.DELETE_TOKEN;

  if (!expectedToken) {
    console.error(`[AUTH] ${tokenType.toUpperCase()}_TOKEN environment variable not set`);
    return {
      success: false,
      error: 'Server authentication not configured',
      statusCode: 500
    };
  }

  if (token !== expectedToken) {
    console.warn(`[AUTH] Invalid ${tokenType} token attempt from request`);
    return {
      success: false,
      error: `Invalid ${tokenType} token`,
      statusCode: 403
    };
  }

  return { success: true };
}

// Main authentication function for route handlers
export function authenticateRequest(
  request: NextRequest, 
  tokenType: TokenType,
  allowQueryToken = false
): AuthResult {
  const token = extractToken(request, allowQueryToken);
  
  if (!token) {
    const authMethod = allowQueryToken 
      ? 'Authorization header (Bearer token) or ?apiKey query parameter'
      : 'Authorization header (Bearer token)';
    
    console.warn(`[AUTH] No ${tokenType} token provided via ${authMethod}`);
    return {
      success: false,
      error: `${tokenType.charAt(0).toUpperCase() + tokenType.slice(1)} authentication required. Use ${authMethod}.`,
      statusCode: 401
    };
  }

  return validateToken(token, tokenType);
}

// Middleware helper to create authentication response
export function createAuthErrorResponse(result: AuthResult): NextResponse {
  const statusCode = result.statusCode || 401;
  return NextResponse.json(
    {
      error: statusCode === 401 ? 'Unauthorized' : 'Forbidden',
      message: result.error || 'Authentication required',
      statusCode
    },
    { status: statusCode }
  );
}

// Route handler wrapper for developer authentication
export function withDeveloperAuth<T extends any[]>(
  handler: (request: NextRequest, ...args: T) => Promise<NextResponse>
) {
  return async (request: NextRequest, ...args: T): Promise<NextResponse> => {
    const authResult = authenticateRequest(request, 'developer');
    
    if (!authResult.success) {
      return createAuthErrorResponse(authResult);
    }

    try {
      return await handler(request, ...args);
    } catch (error) {
      console.error('[AUTH] Error in authenticated route handler:', error);
      return NextResponse.json(
        { error: 'Internal Server Error', message: 'An error occurred processing the request' },
        { status: 500 }
      );
    }
  };
}

// Route handler wrapper for delete authentication (allows query parameter)
export function withDeleteAuth<T extends any[]>(
  handler: (request: NextRequest, ...args: T) => Promise<NextResponse>
) {
  return async (request: NextRequest, ...args: T): Promise<NextResponse> => {
    const authResult = authenticateRequest(request, 'delete', true);
    
    if (!authResult.success) {
      return createAuthErrorResponse(authResult);
    }

    try {
      return await handler(request, ...args);
    } catch (error) {
      console.error('[AUTH] Error in authenticated delete route handler:', error);
      return NextResponse.json(
        { error: 'Internal Server Error', message: 'An error occurred processing the request' },
        { status: 500 }
      );
    }
  };
}

// Utility function to check if a route requires authentication
export function isProtectedApiRoute(pathname: string): { 
  protected: boolean; 
  tokenType?: TokenType; 
  allowQuery?: boolean;
} {
  // Always public routes (no authentication required for any method)
  const alwaysPublicRoutes = [
    '/api/auth'          // Token utilities
  ];

  // Developer token required routes (all methods)
  const developerRoutes = [
    '/api/health',
    '/api/preview-email',
    '/api/assets'
  ];

  // Check if it's always public
  if (alwaysPublicRoutes.some(route => pathname.startsWith(route))) {
    return { protected: false };
  }

  // Check if it's a developer route
  if (developerRoutes.some(route => pathname.startsWith(route))) {
    return { protected: true, tokenType: 'developer' };
  }

  // Data endpoints (contact, newsletter, workshop) have method-specific protection
  if (pathname.match(/^\/api\/(contact|newsletter|workshop)$/)) {
    // POST is public, GET requires developer token, DELETE requires delete token
    // The middleware will handle method-specific logic
    return { protected: true, tokenType: 'developer' }; // Default assumption, middleware overrides
  }

  // DELETE requests with IDs require delete token (allow query parameter)
  if (pathname.match(/^\/api\/(contact|newsletter|workshop)\/\d+$/)) {
    return { protected: true, tokenType: 'delete', allowQuery: true };
  }

  // Default: protect all other API routes with developer token
  if (pathname.startsWith('/api/')) {
    return { protected: true, tokenType: 'developer' };
  }

  return { protected: false };
}

// Utility to log authentication events
export function logAuthEvent(
  event: 'success' | 'failure' | 'missing_token' | 'invalid_token',
  tokenType: TokenType,
  pathname: string,
  additionalInfo?: string
) {
  const timestamp = new Date().toISOString();
  const logLevel = event === 'success' ? 'info' : 'warn';
  const message = `[AUTH:${logLevel.toUpperCase()}] ${timestamp} - ${event.toUpperCase()} - ${tokenType} token for ${pathname}${additionalInfo ? ` - ${additionalInfo}` : ''}`;
  
  if (logLevel === 'info') {
    console.log(message);
  } else {
    console.warn(message);
  }
}
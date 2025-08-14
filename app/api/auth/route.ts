import { NextRequest, NextResponse } from 'next/server';
import { 
  validateAuthEnvironment, 
  extractToken, 
  validateToken, 
  logAuthEvent 
} from '@/lib/auth';

// GET /api/auth - Token validation and environment info endpoint
export async function GET(request: NextRequest) {
  try {
    // Check environment variables
    const envValidation = validateAuthEnvironment();
    
    // Extract token if provided
    const token = extractToken(request, true); // Allow query parameter for testing
    
    const response: any = {
      timestamp: new Date().toISOString(),
      environment: {
        isValid: envValidation.isValid,
        hasTokens: {
          developer: !!process.env.DEVELOPER_TOKEN,
          delete: !!process.env.DELETE_TOKEN
        }
      }
    };

    // If environment is not valid, return the missing variables
    if (!envValidation.isValid) {
      response.environment.missingVariables = envValidation.missingVars;
      logAuthEvent('failure', 'developer', '/api/auth', 'Missing environment variables');
      
      return NextResponse.json(response, { 
        status: 500,
        headers: { 'Cache-Control': 'no-store' }
      });
    }

    // If token is provided, validate it
    if (token) {
      // Try to validate as developer token first, then delete token
      const devResult = validateToken(token, 'developer');
      const deleteResult = validateToken(token, 'delete');
      
      response.tokenValidation = {
        provided: true,
        developer: {
          valid: devResult.success,
          error: devResult.success ? undefined : devResult.error
        },
        delete: {
          valid: deleteResult.success,
          error: deleteResult.success ? undefined : deleteResult.error
        }
      };

      if (devResult.success) {
        logAuthEvent('success', 'developer', '/api/auth', 'Token validation');
      } else if (deleteResult.success) {
        logAuthEvent('success', 'delete', '/api/auth', 'Token validation');
      } else {
        logAuthEvent('invalid_token', 'developer', '/api/auth', 'Token validation failed');
      }
    } else {
      response.tokenValidation = {
        provided: false,
        message: 'No token provided. Use Authorization: Bearer <token> header or ?apiKey=<token> query parameter.'
      };
      logAuthEvent('missing_token', 'developer', '/api/auth', 'No token provided for validation');
    }

    // Add usage examples
    response.usage = {
      headerAuth: 'Authorization: Bearer YOUR_TOKEN',
      queryAuth: '?apiKey=YOUR_TOKEN',
      endpoints: {
        public: [
          'POST /api/contact',
          'POST /api/newsletter', 
          'POST /api/workshop'
        ],
        developerToken: [
          'GET /api/contact',
          'GET /api/newsletter',
          'GET /api/workshop',
          'GET /api/health',
          'GET /api/preview-email',
          'GET /api/assets/*'
        ],
        deleteToken: [
          'DELETE /api/contact/:id',
          'DELETE /api/contact (bulk)',
          'DELETE /api/newsletter/:id',
          'DELETE /api/newsletter (bulk)',
          'DELETE /api/workshop/:id',
          'DELETE /api/workshop (bulk)'
        ]
      }
    };

    return NextResponse.json(response, {
      headers: { 'Cache-Control': 'no-store' }
    });
    
  } catch (error) {
    console.error('[AUTH] Error in auth endpoint:', error);
    logAuthEvent('failure', 'developer', '/api/auth', `Server error: ${error}`);
    
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'An error occurred while processing the authentication request',
        timestamp: new Date().toISOString()
      },
      { 
        status: 500,
        headers: { 'Cache-Control': 'no-store' }
      }
    );
  }
}

// POST /api/auth - Token generation/rotation endpoint (future use)
export async function POST(request: NextRequest) {
  return NextResponse.json(
    {
      error: 'Not Implemented',
      message: 'Token generation/rotation not implemented yet',
      timestamp: new Date().toISOString()
    },
    { 
      status: 501,
      headers: { 'Cache-Control': 'no-store' }
    }
  );
}
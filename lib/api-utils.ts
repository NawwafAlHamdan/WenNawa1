import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import type { ApiSuccessResponse, ApiErrorResponse } from './api-schemas';

// Rate limiting stub - would integrate with Redis/Upstash in production
export const RATE_LIMITS = {
  contact: { requests: 5, window: 60 }, // 5 requests per minute
  newsletter: { requests: 3, window: 60 }, // 3 requests per minute
  workshop: { requests: 2, window: 300 }, // 2 requests per 5 minutes
} as const;

// TODO: Implement actual rate limiting
export function checkRateLimit(endpoint: keyof typeof RATE_LIMITS, clientIP: string): boolean {
  // Stub implementation - always allow for now
  console.log(`[RATE_LIMIT] ${endpoint} request from ${clientIP} - ${RATE_LIMITS[endpoint].requests}/${RATE_LIMITS[endpoint].window}s`);
  return true;
}

export function createSuccessResponse(
  message: string,
  data: any,
  status: number = 200
): NextResponse<ApiSuccessResponse> {
  return NextResponse.json(
    {
      success: true,
      message,
      timestamp: new Date().toISOString(),
      data
    },
    { status }
  );
}

export function createErrorResponse(
  error: string,
  message?: string,
  details?: string[],
  status: number = 400
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error,
      message,
      details,
      timestamp: new Date().toISOString()
    },
    { status }
  );
}

export function createValidationErrorResponse(zodError: ZodError): NextResponse<ApiErrorResponse> {
  const details = zodError.errors.map(err => `${err.path.join('.')}: ${err.message}`);
  
  return createErrorResponse(
    'Validation Error',
    'The request data is invalid',
    details,
    400
  );
}

export function createStorageErrorResponse(storageError: any): NextResponse<ApiErrorResponse> {
  // Handle different types of storage errors
  if (storageError?.error?.includes('already exists')) {
    return createErrorResponse(
      'Conflict',
      'A record with this information already exists',
      undefined,
      409
    );
  }
  
  if (storageError?.error?.includes('Database error')) {
    console.error('[API] Database error:', storageError.error);
    return createErrorResponse(
      'Database Error',
      'Unable to save data at this time',
      undefined,
      503
    );
  }
  
  if (storageError?.error?.includes('not available')) {
    console.error('[API] Storage not available:', storageError.error);
    return createErrorResponse(
      'Service Unavailable',
      'Database service is temporarily unavailable',
      undefined,
      503
    );
  }
  
  // Generic storage error
  console.error('[API] Storage error:', storageError);
  return createErrorResponse(
    'Internal Server Error',
    'Unable to process your request',
    undefined,
    500
  );
}

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const remoteAddr = request.headers.get('x-vercel-forwarded-for');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  return realIP || remoteAddr || '127.0.0.1';
}

export function logAPIRequest(
  method: string,
  endpoint: string,
  clientIP: string,
  success: boolean,
  responseTime?: number
): void {
  const status = success ? '✅' : '❌';
  const time = responseTime ? ` (${responseTime}ms)` : '';
  console.log(`[API] ${status} ${method} ${endpoint} from ${clientIP}${time}`);
}
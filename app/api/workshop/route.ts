import { NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { workshopRegistrationApiSchema } from '../../../lib/api-schemas';
import { getStorageInstance } from '../../../lib/db';
import {
  createSuccessResponse,
  createErrorResponse,
  createValidationErrorResponse,
  createStorageErrorResponse,
  checkRateLimit,
  getClientIP,
  logAPIRequest
} from '../../../lib/api-utils';

// POST /api/workshop - Public endpoint for workshop registrations
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const clientIP = getClientIP(request);
  
  try {
    // Rate limiting check - stricter for workshop registrations
    if (!checkRateLimit('workshop', clientIP)) {
      logAPIRequest('POST', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Rate Limit Exceeded',
        'Too many workshop registration attempts. Please try again later.',
        undefined,
        429
      );
    }

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      logAPIRequest('POST', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Invalid JSON',
        'Request body must be valid JSON'
      );
    }

    // Validate with Zod schema
    let validatedData;
    try {
      validatedData = workshopRegistrationApiSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        logAPIRequest('POST', '/api/workshop', clientIP, false, Date.now() - startTime);
        return createValidationErrorResponse(error);
      }
      throw error;
    }

    // Get storage instance
    const storage = getStorageInstance();
    if (!storage) {
      console.error('[WORKSHOP] Storage not available - database not configured');
      logAPIRequest('POST', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Service Unavailable',
        'Workshop registration service is temporarily unavailable',
        undefined,
        503
      );
    }

    // Save to database via storage layer
    const result = await storage.createWorkshopRegistration(validatedData);
    
    if (!result.success) {
      logAPIRequest('POST', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(result);
    }

    // Prepare success response data
    const responseData = {
      id: result.data!.id,
      name: result.data!.name,
      email: result.data!.email,
      payment: result.data!.payment,
      bundle: result.data!.bundle,
      registeredAt: result.data!.createdAt,
      // Include friend information if provided
      ...(result.data!.friend1Name && {
        friend1: {
          name: result.data!.friend1Name,
          email: result.data!.friend1Email
        }
      }),
      ...(result.data!.friend2Name && {
        friend2: {
          name: result.data!.friend2Name,
          email: result.data!.friend2Email
        }
      })
    };

    // Success response
    const responseTime = Date.now() - startTime;
    logAPIRequest('POST', '/api/workshop', clientIP, true, responseTime);
    
    return createSuccessResponse(
      'Workshop registration completed successfully',
      responseData,
      201
    );

  } catch (error) {
    console.error('[WORKSHOP] Unexpected error:', error);
    logAPIRequest('POST', '/api/workshop', clientIP, false, Date.now() - startTime);
    
    return createErrorResponse(
      'Internal Server Error',
      'An unexpected error occurred',
      undefined,
      500
    );
  }
}

// GET /api/workshop - Protected endpoint that requires DEVELOPER_TOKEN
export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const clientIP = getClientIP(request);
  
  try {
    // Check for developer token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token || token !== process.env.DEVELOPER_TOKEN) {
      logAPIRequest('GET', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Unauthorized',
        'Valid DEVELOPER_TOKEN required',
        undefined,
        401
      );
    }

    // Get storage instance
    const storage = getStorageInstance();
    if (!storage) {
      console.error('[WORKSHOP] Storage not available - database not configured');
      logAPIRequest('GET', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Service Unavailable',
        'Workshop service is temporarily unavailable',
        undefined,
        503
      );
    }

    // Get pagination parameters
    const url = new URL(request.url);
    const page = Math.max(parseInt(url.searchParams.get('page') || '1'), 1);
    const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '50'), 1), 100);
    const offset = (page - 1) * limit;

    // Get filter parameters (stubbed for future implementation)
    const filters = {
      search: url.searchParams.get('search')?.trim() || undefined,
      payment: url.searchParams.get('payment')?.trim() || undefined, // venue, online
      bundle: url.searchParams.get('bundle')?.trim() || undefined, // 89, 199
      hasFriends: url.searchParams.get('hasFriends') === 'true' ? true : 
                  url.searchParams.get('hasFriends') === 'false' ? false : undefined,
      dateFrom: url.searchParams.get('dateFrom') || undefined,
      dateTo: url.searchParams.get('dateTo') || undefined,
      sortBy: url.searchParams.get('sortBy') || 'createdAt',
      sortOrder: (url.searchParams.get('sortOrder')?.toLowerCase() === 'asc') ? 'asc' : 'desc'
    };

    // Log filter usage for future implementation
    if (filters.search || filters.payment || filters.bundle || filters.hasFriends !== undefined || filters.dateFrom || filters.dateTo) {
      console.log('[WORKSHOP] Filters requested (not yet implemented):', filters);
    }

    // Get workshop registrations
    const result = await storage.getWorkshopRegistrations({ page, limit, offset });
    
    if (!result.success) {
      logAPIRequest('GET', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(result);
    }

    // Success response
    const responseTime = Date.now() - startTime;
    logAPIRequest('GET', '/api/workshop', clientIP, true, responseTime);
    
    return createSuccessResponse(
      `Retrieved ${result.data!.registrations.length} workshop registrations`,
      {
        ...result.data!,
        filters: filters,
        availableFilters: {
          search: 'Search in name, email',
          payment: 'Filter by payment type (venue, online)',
          bundle: 'Filter by bundle type (89, 199)',
          hasFriends: 'Filter by friend registrations (true, false)',
          dateFrom: 'Filter from date (YYYY-MM-DD)',
          dateTo: 'Filter to date (YYYY-MM-DD)',
          sortBy: 'Sort by field (createdAt, name, email, payment, bundle)',
          sortOrder: 'Sort order (asc, desc)'
        }
      }
    );

  } catch (error) {
    console.error('[WORKSHOP] Unexpected error:', error);
    logAPIRequest('GET', '/api/workshop', clientIP, false, Date.now() - startTime);
    
    return createErrorResponse(
      'Internal Server Error',
      'An unexpected error occurred',
      undefined,
      500
    );
  }
}

// DELETE /api/workshop - Protected endpoint that requires DELETE_TOKEN (bulk delete)
export async function DELETE(request: NextRequest) {
  const startTime = Date.now();
  const clientIP = getClientIP(request);
  
  try {
    // Check for delete token - support both Bearer and query parameter
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const queryToken = request.nextUrl.searchParams.get('apiKey');
    
    if (!token && !queryToken) {
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Unauthorized',
        'Valid DELETE_TOKEN required. Use Authorization header (Bearer token) or ?apiKey query parameter.',
        undefined,
        401
      );
    }

    if ((token || queryToken) !== process.env.DELETE_TOKEN) {
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Forbidden',
        'Invalid DELETE_TOKEN',
        undefined,
        403
      );
    }

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Invalid JSON',
        'Request body must be valid JSON'
      );
    }

    const { ids, transaction = true } = body || {};
    
    if (!Array.isArray(ids) || ids.length === 0) {
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Invalid Request',
        'IDs array is required and must not be empty',
        ['Expected: {"ids": [1, 2, 3]}']
      );
    }

    // Validate IDs are numbers and limit bulk operations
    const invalidIds = ids.filter(id => !Number.isInteger(id) || id <= 0);
    if (invalidIds.length > 0) {
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Invalid IDs',
        'All IDs must be positive integers',
        [`Invalid IDs: ${invalidIds.join(', ')}`]
      );
    }

    // Limit bulk delete size for safety
    if (ids.length > 50) { // Workshops are more complex, lower limit
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Request Too Large',
        'Bulk delete limited to 50 workshop registrations at once',
        [`Requested: ${ids.length}, Maximum: 50`],
        413
      );
    }

    // Get storage instance
    const storage = getStorageInstance();
    if (!storage) {
      console.error('[WORKSHOP] Storage not available - database not configured');
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Service Unavailable',
        'Workshop service is temporarily unavailable',
        undefined,
        503
      );
    }

    // For bulk operations, we can add transaction support logging
    if (transaction && ids.length > 1) {
      console.log(`[WORKSHOP] Starting transactional bulk delete for ${ids.length} records`);
    }

    // Delete workshop registrations (the storage layer handles transactions internally)
    const result = await storage.deleteWorkshopRegistrations(ids);
    
    if (!result.success) {
      console.error(`[WORKSHOP] Bulk delete failed for IDs: ${ids.join(', ')}`);
      logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(result);
    }

    // Check if all requested IDs were deleted
    const deletedCount = result.data!.deletedCount;
    const requestedCount = ids.length;
    const partialDelete = deletedCount < requestedCount;

    if (partialDelete) {
      console.warn(`[WORKSHOP] Partial delete: ${deletedCount}/${requestedCount} records deleted`);
    }

    // Success response
    const responseTime = Date.now() - startTime;
    logAPIRequest('DELETE', '/api/workshop', clientIP, true, responseTime);
    
    return createSuccessResponse(
      partialDelete 
        ? `Partial delete: ${deletedCount} of ${requestedCount} workshop registrations deleted`
        : `${deletedCount} workshop registration(s) deleted successfully`,
      {
        deletedCount: deletedCount,
        requestedCount: requestedCount,
        success: !partialDelete,
        requestedIds: ids,
        transactional: transaction && ids.length > 1,
        deletedAt: new Date().toISOString()
      },
      partialDelete ? 207 : 200 // 207 Multi-Status for partial success
    );

  } catch (error) {
    console.error('[WORKSHOP] Unexpected error:', error);
    logAPIRequest('DELETE', '/api/workshop', clientIP, false, Date.now() - startTime);
    
    return createErrorResponse(
      'Internal Server Error',
      'An unexpected error occurred',
      undefined,
      500
    );
  }
}
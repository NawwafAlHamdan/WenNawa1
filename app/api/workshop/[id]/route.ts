import { NextRequest } from 'next/server';
import { getStorageInstance } from '../../../../lib/db';
import {
  createSuccessResponse,
  createErrorResponse,
  createStorageErrorResponse,
  getClientIP,
  logAPIRequest
} from '../../../../lib/api-utils';

// DELETE /api/workshop/[id] - Protected endpoint that requires DELETE_TOKEN
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now();
  const clientIP = getClientIP(request);
  
  try {
    // Check for delete token - support both Bearer and query parameter
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const queryToken = request.nextUrl.searchParams.get('apiKey');
    
    if (!token && !queryToken) {
      logAPIRequest('DELETE', `/api/workshop/[id]`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Unauthorized',
        'Valid DELETE_TOKEN required. Use Authorization header (Bearer token) or ?apiKey query parameter.',
        undefined,
        401
      );
    }

    if ((token || queryToken) !== process.env.DELETE_TOKEN) {
      logAPIRequest('DELETE', `/api/workshop/[id]`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Forbidden',
        'Invalid DELETE_TOKEN',
        undefined,
        403
      );
    }

    // Parse and validate ID parameter
    const id = parseInt(params.id);
    
    if (isNaN(id) || id <= 0) {
      logAPIRequest('DELETE', `/api/workshop/${params.id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Invalid ID',
        'Workshop registration ID must be a positive integer',
        [`Received: ${params.id}`]
      );
    }

    // Get storage instance
    const storage = getStorageInstance();
    if (!storage) {
      console.error('[WORKSHOP] Storage not available - database not configured');
      logAPIRequest('DELETE', `/api/workshop/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Service Unavailable',
        'Workshop service is temporarily unavailable',
        undefined,
        503
      );
    }

    // Check if workshop registration exists before attempting delete
    const existingRegistration = await storage.getWorkshopRegistrationById(id);
    
    if (!existingRegistration.success) {
      logAPIRequest('DELETE', `/api/workshop/${id}`, clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(existingRegistration);
    }

    if (!existingRegistration.data) {
      logAPIRequest('DELETE', `/api/workshop/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Not Found',
        `Workshop registration with ID ${id} not found`,
        undefined,
        404
      );
    }

    // Delete the workshop registration
    const result = await storage.deleteWorkshopRegistration(id);
    
    if (!result.success) {
      logAPIRequest('DELETE', `/api/workshop/${id}`, clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(result);
    }

    if (!result.data) {
      logAPIRequest('DELETE', `/api/workshop/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Not Found',
        `Workshop registration with ID ${id} not found`,
        undefined,
        404
      );
    }

    // Success response
    const responseTime = Date.now() - startTime;
    logAPIRequest('DELETE', `/api/workshop/${id}`, clientIP, true, responseTime);
    
    return createSuccessResponse(
      `Workshop registration ${id} deleted successfully`,
      {
        id: id,
        deletedAt: new Date().toISOString(),
        originalData: {
          name: existingRegistration.data.name,
          email: existingRegistration.data.email,
          payment: existingRegistration.data.payment,
          bundle: existingRegistration.data.bundle,
          createdAt: existingRegistration.data.createdAt,
          ...(existingRegistration.data.friend1Name && {
            friends: [
              { name: existingRegistration.data.friend1Name, email: existingRegistration.data.friend1Email },
              ...(existingRegistration.data.friend2Name ? [{ name: existingRegistration.data.friend2Name, email: existingRegistration.data.friend2Email }] : [])
            ]
          })
        }
      }
    );

  } catch (error) {
    console.error('[WORKSHOP] Unexpected error:', error);
    const responseTime = Date.now() - startTime;
    logAPIRequest('DELETE', `/api/workshop/${params.id}`, clientIP, false, responseTime);
    
    return createErrorResponse(
      'Internal Server Error',
      'An unexpected error occurred',
      undefined,
      500
    );
  }
}
import { NextRequest } from 'next/server';
import { getStorageInstance } from '../../../../lib/db';
import {
  createSuccessResponse,
  createErrorResponse,
  createStorageErrorResponse,
  getClientIP,
  logAPIRequest
} from '../../../../lib/api-utils';

// DELETE /api/newsletter/[id] - Protected endpoint that requires DELETE_TOKEN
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
      logAPIRequest('DELETE', `/api/newsletter/[id]`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Unauthorized',
        'Valid DELETE_TOKEN required. Use Authorization header (Bearer token) or ?apiKey query parameter.',
        undefined,
        401
      );
    }

    if ((token || queryToken) !== process.env.DELETE_TOKEN) {
      logAPIRequest('DELETE', `/api/newsletter/[id]`, clientIP, false, Date.now() - startTime);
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
      logAPIRequest('DELETE', `/api/newsletter/${params.id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Invalid ID',
        'Newsletter subscription ID must be a positive integer',
        [`Received: ${params.id}`]
      );
    }

    // Get storage instance
    const storage = getStorageInstance();
    if (!storage) {
      console.error('[NEWSLETTER] Storage not available - database not configured');
      logAPIRequest('DELETE', `/api/newsletter/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Service Unavailable',
        'Newsletter service is temporarily unavailable',
        undefined,
        503
      );
    }

    // Check if newsletter subscription exists before attempting delete
    const existingSubscription = await storage.getNewsletterSubscriptionById(id);
    
    if (!existingSubscription.success) {
      logAPIRequest('DELETE', `/api/newsletter/${id}`, clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(existingSubscription);
    }

    if (!existingSubscription.data) {
      logAPIRequest('DELETE', `/api/newsletter/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Not Found',
        `Newsletter subscription with ID ${id} not found`,
        undefined,
        404
      );
    }

    // Delete the newsletter subscription
    const result = await storage.deleteNewsletterSubscription(id);
    
    if (!result.success) {
      logAPIRequest('DELETE', `/api/newsletter/${id}`, clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(result);
    }

    if (!result.data) {
      logAPIRequest('DELETE', `/api/newsletter/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Not Found',
        `Newsletter subscription with ID ${id} not found`,
        undefined,
        404
      );
    }

    // Success response
    const responseTime = Date.now() - startTime;
    logAPIRequest('DELETE', `/api/newsletter/${id}`, clientIP, true, responseTime);
    
    return createSuccessResponse(
      `Newsletter subscription ${id} deleted successfully`,
      {
        id: id,
        deletedAt: new Date().toISOString(),
        originalData: {
          email: existingSubscription.data.email,
          createdAt: existingSubscription.data.createdAt
        }
      }
    );

  } catch (error) {
    console.error('[NEWSLETTER] Unexpected error:', error);
    const responseTime = Date.now() - startTime;
    logAPIRequest('DELETE', `/api/newsletter/${params.id}`, clientIP, false, responseTime);
    
    return createErrorResponse(
      'Internal Server Error',
      'An unexpected error occurred',
      undefined,
      500
    );
  }
}
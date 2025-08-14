import { NextRequest } from 'next/server';
import { getStorageInstance } from '../../../../lib/db';
import {
  createSuccessResponse,
  createErrorResponse,
  createStorageErrorResponse,
  getClientIP,
  logAPIRequest
} from '../../../../lib/api-utils';

// DELETE /api/contact/[id] - Protected endpoint that requires DELETE_TOKEN
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const startTime = Date.now();
  const clientIP = getClientIP(request);
  
  try {
    // Check for delete token - middleware handles this, but we double-check for explicit error handling
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const queryToken = request.nextUrl.searchParams.get('apiKey');
    
    if (!token && !queryToken) {
      logAPIRequest('DELETE', `/api/contact/[id]`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Unauthorized',
        'Valid DELETE_TOKEN required. Use Authorization header (Bearer token) or ?apiKey query parameter.',
        undefined,
        401
      );
    }

    if ((token || queryToken) !== process.env.DELETE_TOKEN) {
      logAPIRequest('DELETE', `/api/contact/[id]`, clientIP, false, Date.now() - startTime);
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
      logAPIRequest('DELETE', `/api/contact/${params.id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Invalid ID',
        'Contact ID must be a positive integer',
        [`Received: ${params.id}`]
      );
    }

    // Get storage instance
    const storage = getStorageInstance();
    if (!storage) {
      console.error('[CONTACT] Storage not available - database not configured');
      logAPIRequest('DELETE', `/api/contact/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Service Unavailable',
        'Contact service is temporarily unavailable',
        undefined,
        503
      );
    }

    // Check if contact exists before attempting delete
    const existingContact = await storage.getContactSubmissionById(id);
    
    if (!existingContact.success) {
      logAPIRequest('DELETE', `/api/contact/${id}`, clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(existingContact);
    }

    if (!existingContact.data) {
      logAPIRequest('DELETE', `/api/contact/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Not Found',
        `Contact submission with ID ${id} not found`,
        undefined,
        404
      );
    }

    // Delete the contact submission
    const result = await storage.deleteContactSubmission(id);
    
    if (!result.success) {
      logAPIRequest('DELETE', `/api/contact/${id}`, clientIP, false, Date.now() - startTime);
      return createStorageErrorResponse(result);
    }

    if (!result.data) {
      logAPIRequest('DELETE', `/api/contact/${id}`, clientIP, false, Date.now() - startTime);
      return createErrorResponse(
        'Not Found',
        `Contact submission with ID ${id} not found`,
        undefined,
        404
      );
    }

    // Success response
    const responseTime = Date.now() - startTime;
    logAPIRequest('DELETE', `/api/contact/${id}`, clientIP, true, responseTime);
    
    return createSuccessResponse(
      `Contact submission ${id} deleted successfully`,
      {
        id: id,
        deletedAt: new Date().toISOString(),
        originalData: {
          name: existingContact.data.name,
          email: existingContact.data.email,
          createdAt: existingContact.data.createdAt
        }
      }
    );

  } catch (error) {
    console.error('[CONTACT] Unexpected error:', error);
    const responseTime = Date.now() - startTime;
    logAPIRequest('DELETE', `/api/contact/${params.id}`, clientIP, false, responseTime);
    
    return createErrorResponse(
      'Internal Server Error',
      'An unexpected error occurred',
      undefined,
      500
    );
  }
}
import { NextRequest } from 'next/server';
import { getStorageInstance, checkDatabaseHealth } from '../../../lib/db';
import {
  createSuccessResponse,
  createErrorResponse,
  getClientIP,
  logAPIRequest
} from '../../../lib/api-utils';

// Health check interface
interface HealthCheck {
  service: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  latency?: number;
  error?: string;
  details?: any;
}

// Check email service readiness (stub)
async function checkEmailService(): Promise<HealthCheck> {
  try {
    const requiredEnvVars = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'FROM_EMAIL'];
    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      return {
        service: 'email',
        status: 'unhealthy',
        error: `Missing environment variables: ${missingVars.join(', ')}`
      };
    }

    // TODO: Add actual SMTP connection test
    // For now, just check if all required variables are present
    return {
      service: 'email',
      status: 'healthy',
      details: {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        configured: true,
        note: 'Configuration verified - actual connection test not implemented'
      }
    };
  } catch (error) {
    return {
      service: 'email',
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown email service error'
    };
  }
}

// Check database readiness
async function checkDatabaseService(): Promise<HealthCheck> {
  try {
    const storage = getStorageInstance();
    
    if (!storage) {
      return {
        service: 'database',
        status: 'unhealthy',
        error: 'Storage layer not available - database not configured'
      };
    }

    const healthResult = await checkDatabaseHealth();
    
    if (!healthResult.healthy) {
      return {
        service: 'database',
        status: 'unhealthy',
        error: healthResult.error || 'Database health check failed'
      };
    }

    // Test storage layer
    const statsResult = await storage.getStatistics();
    
    if (!statsResult.success) {
      return {
        service: 'database',
        status: 'degraded',
        latency: healthResult.latency,
        error: 'Database connected but storage operations failing'
      };
    }

    return {
      service: 'database',
      status: 'healthy',
      latency: healthResult.latency,
      details: {
        records: statsResult.data,
        connectionPooled: true
      }
    };
  } catch (error) {
    return {
      service: 'database',
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown database error'
    };
  }
}

// Check authentication service
function checkAuthService(): HealthCheck {
  const requiredTokens = ['DEVELOPER_TOKEN', 'DELETE_TOKEN'];
  const missingTokens = requiredTokens.filter(token => !process.env[token]);
  
  if (missingTokens.length > 0) {
    return {
      service: 'authentication',
      status: 'unhealthy',
      error: `Missing tokens: ${missingTokens.join(', ')}`
    };
  }

  return {
    service: 'authentication',
    status: 'healthy',
    details: {
      tokensConfigured: requiredTokens.length,
      methods: ['Bearer token', 'Query parameter (DELETE)']
    }
  };
}

// GET /api/health - Protected endpoint that requires DEVELOPER_TOKEN
export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const clientIP = getClientIP(request);
  
  try {
    // Get query parameters for detailed checks
    const url = new URL(request.url);
    const includeDetails = url.searchParams.get('details') === 'true';
    const checkService = url.searchParams.get('service'); // database, email, auth

    console.log(`[HEALTH] Health check requested from ${clientIP}${includeDetails ? ' (detailed)' : ''}${checkService ? ` (service: ${checkService})` : ''}`);

    // Run health checks
    const checks: HealthCheck[] = [];
    
    if (!checkService || checkService === 'database') {
      checks.push(await checkDatabaseService());
    }
    
    if (!checkService || checkService === 'email') {
      checks.push(await checkEmailService());
    }
    
    if (!checkService || checkService === 'auth') {
      checks.push(checkAuthService());
    }

    // Determine overall status
    const unhealthyServices = checks.filter(c => c.status === 'unhealthy');
    const degradedServices = checks.filter(c => c.status === 'degraded');
    
    let overallStatus: 'healthy' | 'degraded' | 'unhealthy';
    if (unhealthyServices.length > 0) {
      overallStatus = 'unhealthy';
    } else if (degradedServices.length > 0) {
      overallStatus = 'degraded';
    } else {
      overallStatus = 'healthy';
    }

    const responseTime = Date.now() - startTime;
    
    const response = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      responseTime: `${responseTime}ms`,
      environment: process.env.NODE_ENV || 'development',
      services: checks.reduce((acc, check) => {
        acc[check.service] = {
          status: check.status,
          ...(check.latency && { latency: `${check.latency}ms` }),
          ...(check.error && { error: check.error }),
          ...(includeDetails && check.details && { details: check.details })
        };
        return acc;
      }, {} as Record<string, any>),
      summary: {
        healthy: checks.filter(c => c.status === 'healthy').length,
        degraded: degradedServices.length,
        unhealthy: unhealthyServices.length,
        total: checks.length
      }
    };

    logAPIRequest('GET', '/api/health', clientIP, overallStatus !== 'unhealthy', responseTime);

    // Return appropriate HTTP status based on health
    const httpStatus = overallStatus === 'unhealthy' ? 503 : overallStatus === 'degraded' ? 200 : 200;
    
    return createSuccessResponse(
      `System health: ${overallStatus}`,
      response,
      httpStatus
    );

  } catch (error) {
    console.error('[HEALTH] Unexpected error during health check:', error);
    const responseTime = Date.now() - startTime;
    logAPIRequest('GET', '/api/health', clientIP, false, responseTime);
    
    return createErrorResponse(
      'Health Check Failed',
      'An error occurred while checking system health',
      [error instanceof Error ? error.message : 'Unknown error'],
      500
    );
  }
}
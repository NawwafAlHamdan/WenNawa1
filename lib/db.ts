import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { 
  users, 
  contactSubmissions, 
  newsletterSubscriptions, 
  workshopRegistrations 
} from './schema';
import { Storage, createStorage } from './storage';

// Database connection configuration
interface DatabaseConfig {
  url: string;
  maxConnections?: number;
  idleTimeout?: number;
  connectionTimeout?: number;
  ssl?: boolean;
}

// Connection pool configuration
const DEFAULT_CONFIG: Partial<DatabaseConfig> = {
  maxConnections: 10,
  idleTimeout: 30000, // 30 seconds
  connectionTimeout: 5000, // 5 seconds
  ssl: true
};

// Global connection pool
let connectionPool: postgres.Sql | null = null;
let database: ReturnType<typeof drizzle> | null = null;
let storageInstance: Storage | null = null;

// Environment validation
export function validateDatabaseEnvironment(): { isValid: boolean; missingVars: string[] } {
  const requiredVars = ['POSTGRES_URL'];
  const missingVars = requiredVars.filter(varName => !process.env[varName] || process.env[varName]?.trim() === '');
  
  return {
    isValid: missingVars.length === 0,
    missingVars
  };
}

// Create database connection with pooling
export function createDatabaseConnection(config?: Partial<DatabaseConfig>): postgres.Sql {
  const envValidation = validateDatabaseEnvironment();
  
  if (!envValidation.isValid) {
    throw new Error(`Missing required environment variables: ${envValidation.missingVars.join(', ')}`);
  }

  const connectionConfig = { ...DEFAULT_CONFIG, ...config };
  const databaseUrl = config?.url || process.env.POSTGRES_URL!;

  // Create connection with SSL support
  const connection = postgres(databaseUrl, {
    max: connectionConfig.maxConnections,
    idle_timeout: Math.floor((connectionConfig.idleTimeout || 30000) / 1000), // postgres expects seconds
    connect_timeout: Math.floor((connectionConfig.connectionTimeout || 5000) / 1000), // postgres expects seconds
    ssl: connectionConfig.ssl ? { rejectUnauthorized: false } : false,
    prepare: false, // Disable prepared statements for better compatibility
    transform: {
      undefined: null // Transform undefined values to null
    },
    onnotice: () => {}, // Suppress notices
    debug: process.env.NODE_ENV === 'development' ? console.log : false
  });

  console.log(`[DB] Created connection pool with ${connectionConfig.maxConnections} max connections`);
  return connection;
}

// Get or create database instance
export function getDatabase() {
  if (!database) {
    if (!connectionPool) {
      connectionPool = createDatabaseConnection();
    }
    
    database = drizzle(connectionPool, {
      schema: {
        users,
        contactSubmissions,
        newsletterSubscriptions,
        workshopRegistrations,
      },
      logger: process.env.NODE_ENV === 'development'
    });
    
    console.log('[DB] Database instance created');
  }
  
  return database;
}

// Get or create storage instance (returns null if DB not configured)
export function getStorageInstance(): Storage | null {
  const envValidation = validateDatabaseEnvironment();
  
  if (!envValidation.isValid) {
    console.warn('[DB] Storage instance not available - missing environment variables:', envValidation.missingVars.join(', '));
    return null;
  }

  if (!storageInstance) {
    try {
      const db = getDatabase();
      storageInstance = createStorage(db);
      console.log('[DB] Storage instance created');
    } catch (error) {
      console.error('[DB] Failed to create storage instance:', error);
      return null;
    }
  }
  
  return storageInstance;
}

// Safe version that throws if storage not available
export function requireStorageInstance(): Storage {
  const storage = getStorageInstance();
  if (!storage) {
    throw new Error('Storage not available - check database configuration');
  }
  return storage;
}

// Connection health check
export async function checkDatabaseHealth(): Promise<{
  healthy: boolean;
  latency?: number;
  error?: string;
}> {
  try {
    const start = Date.now();
    if (!connectionPool) {
      connectionPool = createDatabaseConnection();
    }
    await connectionPool`SELECT 1`;
    const latency = Date.now() - start;
    
    console.log(`[DB] Health check successful (${latency}ms)`);
    return { healthy: true, latency };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[DB] Health check failed:', message);
    return { healthy: false, error: message };
  }
}

// Get connection statistics
export function getConnectionStats() {
  if (!connectionPool) {
    return {
      totalConnections: 0,
      idleConnections: 0,
      activeConnections: 0
    };
  }

  // Note: postgres.js doesn't expose detailed connection stats
  // This is a placeholder for potential future implementation
  return {
    totalConnections: (connectionPool as any).options?.max || 0,
    idleConnections: 'N/A', // Not available in postgres.js
    activeConnections: 'N/A' // Not available in postgres.js
  };
}

// Graceful shutdown
export async function closeDatabaseConnection(): Promise<void> {
  try {
    if (connectionPool) {
      await connectionPool.end();
      connectionPool = null;
      database = null;
      storageInstance = null;
      console.log('[DB] Database connections closed gracefully');
    }
  } catch (error) {
    console.error('[DB] Error closing database connections:', error);
  }
}

// Transaction helper
export async function withTransaction<T>(
  callback: (tx: any) => Promise<T>
): Promise<T> {
  const db = getDatabase();
  return db.transaction(async (tx) => {
    console.log('[DB] Transaction started');
    try {
      const result = await callback(tx);
      console.log('[DB] Transaction committed');
      return result;
    } catch (error) {
      console.error('[DB] Transaction rolled back:', error);
      throw error;
    }
  });
}

// Retry helper for database operations
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.warn(`[DB] Operation failed on attempt ${attempt}/${maxRetries}:`, lastError.message);
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
      }
    }
  }
  
  throw lastError!;
}

// Database migration check
export async function checkMigrationStatus(): Promise<{
  tablesExist: boolean;
  missingTables: string[];
}> {
  try {
    if (!connectionPool) {
      connectionPool = createDatabaseConnection();
    }
    
    const expectedTables = ['users', 'contact_submissions', 'newsletter_subscriptions', 'workshop_registrations'];
    const missingTables: string[] = [];
    
    for (const table of expectedTables) {
      try {
        await connectionPool`SELECT 1 FROM ${connectionPool.unsafe(table)} LIMIT 1`;
      } catch (error) {
        missingTables.push(table);
      }
    }
    
    const tablesExist = missingTables.length === 0;
    console.log(`[DB] Migration check: ${tablesExist ? 'All tables exist' : `Missing tables: ${missingTables.join(', ')}`}`);
    
    return { tablesExist, missingTables };
  } catch (error) {
    console.error('[DB] Migration check failed:', error);
    return { tablesExist: false, missingTables: [] };
  }
}

// Export the storage instance for backward compatibility
export const storage = getStorageInstance();

// Process cleanup handlers
if (typeof process !== 'undefined') {
  process.on('SIGINT', async () => {
    console.log('[DB] Received SIGINT, closing database connections...');
    await closeDatabaseConnection();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('[DB] Received SIGTERM, closing database connections...');
    await closeDatabaseConnection();
    process.exit(0);
  });
}

// Re-export everything from the app/db.ts for compatibility
export { getUser, createUser, getClient } from '../app/db';
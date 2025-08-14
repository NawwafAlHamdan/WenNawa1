import { eq, inArray, desc, asc, sql, count } from 'drizzle-orm';

// Custom error class for storage operations
export class StorageError extends Error {
  constructor(
    message: string,
    public code?: string,
    public operation?: string
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

// PostgresError type for error handling
interface PostgresError extends Error {
  code?: string;
}
import { 
  users, 
  contactSubmissions, 
  newsletterSubscriptions, 
  workshopRegistrations 
} from './schema';
import {
  insertUserSchema,
  insertContactSubmissionSchema,
  insertNewsletterSubscriptionSchema,
  insertWorkshopRegistrationSchema,
  updateUserSchema,
  updateContactSubmissionSchema,
  updateNewsletterSubscriptionSchema,
  updateWorkshopRegistrationSchema
} from './schema';
import type {
  User,
  ContactSubmission,
  NewsletterSubscription,
  WorkshopRegistration,
  InsertUser,
  InsertContactSubmission,
  InsertNewsletterSubscription,
  InsertWorkshopRegistration,
  UpdateUser,
  UpdateContactSubmission,
  UpdateNewsletterSubscription,
  UpdateWorkshopRegistration,
  DatabaseResult,
  BulkDeleteResult,
  PaginationParams,
  ContactSubmissionWithPagination,
  NewsletterSubscriptionWithPagination,
  WorkshopRegistrationWithPagination
} from './types';

// Storage class to encapsulate all database operations
export class Storage {
  constructor(private db: any) {}

  // Helper method for error handling and logging
  private handleError(operation: string, error: unknown): DatabaseResult<never> {
    console.error(`[STORAGE:${operation.toUpperCase()}] Error:`, error);
    
    if (error instanceof Error && 'code' in error) {
      const pgError = error as PostgresError;
      // Handle specific PostgreSQL errors
      switch (pgError.code) {
        case '23505': // Unique violation
          return {
            success: false,
            error: 'Record already exists with this unique value'
          };
        case '23502': // Not null violation
          return {
            success: false,
            error: 'Required field is missing'
          };
        case '23503': // Foreign key violation
          return {
            success: false,
            error: 'Referenced record does not exist'
          };
        case '42P01': // Undefined table
          return {
            success: false,
            error: 'Database table does not exist - run migrations'
          };
        default:
          return {
            success: false,
            error: `Database error: ${pgError.message}`
          };
      }
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown database error'
    };
  }

  // Helper method for logging successful operations
  private logSuccess(operation: string, details?: string) {
    console.log(`[STORAGE:${operation.toUpperCase()}] Success${details ? `: ${details}` : ''}`);
  }

  // ============================================================================
  // USERS TABLE OPERATIONS
  // ============================================================================

  async createUser(data: InsertUser): Promise<DatabaseResult<User>> {
    try {
      // Validate input data
      const validated = insertUserSchema.parse(data);
      
      const [user] = await this.db.insert(users).values(validated).returning();
      
      this.logSuccess('createUser', `Created user with email: ${user.email}`);
      return { success: true, data: user };
    } catch (error) {
      return this.handleError('createUser', error);
    }
  }

  async getUserById(id: number): Promise<DatabaseResult<User | null>> {
    try {
      const [user] = await this.db.select().from(users).where(eq(users.id, id));
      
      this.logSuccess('getUserById', user ? `Found user ${id}` : `User ${id} not found`);
      return { success: true, data: user || null };
    } catch (error) {
      return this.handleError('getUserById', error);
    }
  }

  async getUserByEmail(email: string): Promise<DatabaseResult<User | null>> {
    try {
      const [user] = await this.db.select().from(users).where(eq(users.email, email));
      
      this.logSuccess('getUserByEmail', user ? `Found user ${email}` : `User ${email} not found`);
      return { success: true, data: user || null };
    } catch (error) {
      return this.handleError('getUserByEmail', error);
    }
  }

  async getUserByUsername(username: string): Promise<DatabaseResult<User | null>> {
    try {
      const [user] = await this.db.select().from(users).where(eq(users.username, username));
      
      this.logSuccess('getUserByUsername', user ? `Found user ${username}` : `User ${username} not found`);
      return { success: true, data: user || null };
    } catch (error) {
      return this.handleError('getUserByUsername', error);
    }
  }

  async updateUser(id: number, data: UpdateUser): Promise<DatabaseResult<User>> {
    try {
      // Validate input data
      const validated = updateUserSchema.parse(data);
      
      const [user] = await this.db
        .update(users)
        .set(validated)
        .where(eq(users.id, id))
        .returning();
      
      if (!user) {
        return { success: false, error: `User with ID ${id} not found` };
      }
      
      this.logSuccess('updateUser', `Updated user ${id}`);
      return { success: true, data: user };
    } catch (error) {
      return this.handleError('updateUser', error);
    }
  }

  async deleteUser(id: number): Promise<DatabaseResult<boolean>> {
    try {
      const result = await this.db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
      
      const deleted = result.length > 0;
      this.logSuccess('deleteUser', deleted ? `Deleted user ${id}` : `User ${id} not found`);
      return { success: true, data: deleted };
    } catch (error) {
      return this.handleError('deleteUser', error);
    }
  }

  // ============================================================================
  // CONTACT SUBMISSIONS TABLE OPERATIONS
  // ============================================================================

  async createContactSubmission(data: InsertContactSubmission): Promise<DatabaseResult<ContactSubmission>> {
    try {
      // Validate input data
      const validated = insertContactSubmissionSchema.parse(data);
      
      const [submission] = await this.db.insert(contactSubmissions).values(validated).returning();
      
      this.logSuccess('createContactSubmission', `Created submission from ${submission.email}`);
      return { success: true, data: submission };
    } catch (error) {
      return this.handleError('createContactSubmission', error);
    }
  }

  async getContactSubmissions(params?: PaginationParams): Promise<DatabaseResult<ContactSubmissionWithPagination>> {
    try {
      const limit = params?.limit || 50;
      const offset = params?.offset || 0;
      const page = params?.page || 1;

      // Get total count
      const [{ total }] = await this.db
        .select({ total: count() })
        .from(contactSubmissions);

      // Get paginated results
      const submissions = await this.db
        .select()
        .from(contactSubmissions)
        .orderBy(desc(contactSubmissions.createdAt))
        .limit(limit)
        .offset(offset);

      const totalPages = Math.ceil(total / limit);

      const result = {
        submissions,
        total,
        page,
        limit,
        totalPages
      };

      this.logSuccess('getContactSubmissions', `Retrieved ${submissions.length} submissions`);
      return { success: true, data: result };
    } catch (error) {
      return this.handleError('getContactSubmissions', error);
    }
  }

  async getContactSubmissionById(id: number): Promise<DatabaseResult<ContactSubmission | null>> {
    try {
      const [submission] = await this.db
        .select()
        .from(contactSubmissions)
        .where(eq(contactSubmissions.id, id));
      
      this.logSuccess('getContactSubmissionById', submission ? `Found submission ${id}` : `Submission ${id} not found`);
      return { success: true, data: submission || null };
    } catch (error) {
      return this.handleError('getContactSubmissionById', error);
    }
  }

  async updateContactSubmission(id: number, data: UpdateContactSubmission): Promise<DatabaseResult<ContactSubmission>> {
    try {
      // Validate input data
      const validated = updateContactSubmissionSchema.parse(data);
      
      const [submission] = await this.db
        .update(contactSubmissions)
        .set(validated)
        .where(eq(contactSubmissions.id, id))
        .returning();
      
      if (!submission) {
        return { success: false, error: `Contact submission with ID ${id} not found` };
      }
      
      this.logSuccess('updateContactSubmission', `Updated submission ${id}`);
      return { success: true, data: submission };
    } catch (error) {
      return this.handleError('updateContactSubmission', error);
    }
  }

  async deleteContactSubmission(id: number): Promise<DatabaseResult<boolean>> {
    try {
      const result = await this.db
        .delete(contactSubmissions)
        .where(eq(contactSubmissions.id, id))
        .returning({ id: contactSubmissions.id });
      
      const deleted = result.length > 0;
      this.logSuccess('deleteContactSubmission', deleted ? `Deleted submission ${id}` : `Submission ${id} not found`);
      return { success: true, data: deleted };
    } catch (error) {
      return this.handleError('deleteContactSubmission', error);
    }
  }

  async deleteContactSubmissions(ids: number[]): Promise<DatabaseResult<BulkDeleteResult>> {
    try {
      if (ids.length === 0) {
        return { success: true, data: { success: true, deletedCount: 0 } };
      }

      const result = await this.db
        .delete(contactSubmissions)
        .where(inArray(contactSubmissions.id, ids))
        .returning({ id: contactSubmissions.id });
      
      const deletedCount = result.length;
      this.logSuccess('deleteContactSubmissions', `Deleted ${deletedCount}/${ids.length} submissions`);
      
      return { 
        success: true, 
        data: { success: true, deletedCount } 
      };
    } catch (error) {
      return this.handleError('deleteContactSubmissions', error);
    }
  }

  // ============================================================================
  // NEWSLETTER SUBSCRIPTIONS TABLE OPERATIONS
  // ============================================================================

  async createNewsletterSubscription(data: InsertNewsletterSubscription): Promise<DatabaseResult<NewsletterSubscription>> {
    try {
      // Validate input data
      const validated = insertNewsletterSubscriptionSchema.parse(data);
      
      const [subscription] = await this.db.insert(newsletterSubscriptions).values(validated).returning();
      
      this.logSuccess('createNewsletterSubscription', `Created subscription for ${subscription.email}`);
      return { success: true, data: subscription };
    } catch (error) {
      return this.handleError('createNewsletterSubscription', error);
    }
  }

  async getNewsletterSubscriptions(params?: PaginationParams): Promise<DatabaseResult<NewsletterSubscriptionWithPagination>> {
    try {
      const limit = params?.limit || 50;
      const offset = params?.offset || 0;
      const page = params?.page || 1;

      // Get total count
      const [{ total }] = await this.db
        .select({ total: count() })
        .from(newsletterSubscriptions);

      // Get paginated results
      const subscriptions = await this.db
        .select()
        .from(newsletterSubscriptions)
        .orderBy(desc(newsletterSubscriptions.createdAt))
        .limit(limit)
        .offset(offset);

      const totalPages = Math.ceil(total / limit);

      const result = {
        subscriptions,
        total,
        page,
        limit,
        totalPages
      };

      this.logSuccess('getNewsletterSubscriptions', `Retrieved ${subscriptions.length} subscriptions`);
      return { success: true, data: result };
    } catch (error) {
      return this.handleError('getNewsletterSubscriptions', error);
    }
  }

  async getNewsletterSubscriptionById(id: number): Promise<DatabaseResult<NewsletterSubscription | null>> {
    try {
      const [subscription] = await this.db
        .select()
        .from(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.id, id));
      
      this.logSuccess('getNewsletterSubscriptionById', subscription ? `Found subscription ${id}` : `Subscription ${id} not found`);
      return { success: true, data: subscription || null };
    } catch (error) {
      return this.handleError('getNewsletterSubscriptionById', error);
    }
  }

  async deleteNewsletterSubscription(id: number): Promise<DatabaseResult<boolean>> {
    try {
      const result = await this.db
        .delete(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.id, id))
        .returning({ id: newsletterSubscriptions.id });
      
      const deleted = result.length > 0;
      this.logSuccess('deleteNewsletterSubscription', deleted ? `Deleted subscription ${id}` : `Subscription ${id} not found`);
      return { success: true, data: deleted };
    } catch (error) {
      return this.handleError('deleteNewsletterSubscription', error);
    }
  }

  async deleteNewsletterSubscriptions(ids: number[]): Promise<DatabaseResult<BulkDeleteResult>> {
    try {
      if (ids.length === 0) {
        return { success: true, data: { success: true, deletedCount: 0 } };
      }

      const result = await this.db
        .delete(newsletterSubscriptions)
        .where(inArray(newsletterSubscriptions.id, ids))
        .returning({ id: newsletterSubscriptions.id });
      
      const deletedCount = result.length;
      this.logSuccess('deleteNewsletterSubscriptions', `Deleted ${deletedCount}/${ids.length} subscriptions`);
      
      return { 
        success: true, 
        data: { success: true, deletedCount } 
      };
    } catch (error) {
      return this.handleError('deleteNewsletterSubscriptions', error);
    }
  }

  // ============================================================================
  // WORKSHOP REGISTRATIONS TABLE OPERATIONS
  // ============================================================================

  async createWorkshopRegistration(data: InsertWorkshopRegistration): Promise<DatabaseResult<WorkshopRegistration>> {
    try {
      // Validate input data
      const validated = insertWorkshopRegistrationSchema.parse(data);
      
      const [registration] = await this.db.insert(workshopRegistrations).values(validated).returning();
      
      this.logSuccess('createWorkshopRegistration', `Created registration for ${registration.email}`);
      return { success: true, data: registration };
    } catch (error) {
      return this.handleError('createWorkshopRegistration', error);
    }
  }

  async getWorkshopRegistrations(params?: PaginationParams): Promise<DatabaseResult<WorkshopRegistrationWithPagination>> {
    try {
      const limit = params?.limit || 50;
      const offset = params?.offset || 0;
      const page = params?.page || 1;

      // Get total count
      const [{ total }] = await this.db
        .select({ total: count() })
        .from(workshopRegistrations);

      // Get paginated results
      const registrations = await this.db
        .select()
        .from(workshopRegistrations)
        .orderBy(desc(workshopRegistrations.createdAt))
        .limit(limit)
        .offset(offset);

      const totalPages = Math.ceil(total / limit);

      const result = {
        registrations,
        total,
        page,
        limit,
        totalPages
      };

      this.logSuccess('getWorkshopRegistrations', `Retrieved ${registrations.length} registrations`);
      return { success: true, data: result };
    } catch (error) {
      return this.handleError('getWorkshopRegistrations', error);
    }
  }

  async getWorkshopRegistrationById(id: number): Promise<DatabaseResult<WorkshopRegistration | null>> {
    try {
      const [registration] = await this.db
        .select()
        .from(workshopRegistrations)
        .where(eq(workshopRegistrations.id, id));
      
      this.logSuccess('getWorkshopRegistrationById', registration ? `Found registration ${id}` : `Registration ${id} not found`);
      return { success: true, data: registration || null };
    } catch (error) {
      return this.handleError('getWorkshopRegistrationById', error);
    }
  }

  async updateWorkshopRegistration(id: number, data: UpdateWorkshopRegistration): Promise<DatabaseResult<WorkshopRegistration>> {
    try {
      // Validate input data
      const validated = updateWorkshopRegistrationSchema.parse(data);
      
      const [registration] = await this.db
        .update(workshopRegistrations)
        .set(validated)
        .where(eq(workshopRegistrations.id, id))
        .returning();
      
      if (!registration) {
        return { success: false, error: `Workshop registration with ID ${id} not found` };
      }
      
      this.logSuccess('updateWorkshopRegistration', `Updated registration ${id}`);
      return { success: true, data: registration };
    } catch (error) {
      return this.handleError('updateWorkshopRegistration', error);
    }
  }

  async deleteWorkshopRegistration(id: number): Promise<DatabaseResult<boolean>> {
    try {
      const result = await this.db
        .delete(workshopRegistrations)
        .where(eq(workshopRegistrations.id, id))
        .returning({ id: workshopRegistrations.id });
      
      const deleted = result.length > 0;
      this.logSuccess('deleteWorkshopRegistration', deleted ? `Deleted registration ${id}` : `Registration ${id} not found`);
      return { success: true, data: deleted };
    } catch (error) {
      return this.handleError('deleteWorkshopRegistration', error);
    }
  }

  async deleteWorkshopRegistrations(ids: number[]): Promise<DatabaseResult<BulkDeleteResult>> {
    try {
      if (ids.length === 0) {
        return { success: true, data: { success: true, deletedCount: 0 } };
      }

      const result = await this.db
        .delete(workshopRegistrations)
        .where(inArray(workshopRegistrations.id, ids))
        .returning({ id: workshopRegistrations.id });
      
      const deletedCount = result.length;
      this.logSuccess('deleteWorkshopRegistrations', `Deleted ${deletedCount}/${ids.length} registrations`);
      
      return { 
        success: true, 
        data: { success: true, deletedCount } 
      };
    } catch (error) {
      return this.handleError('deleteWorkshopRegistrations', error);
    }
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  // Test database connection
  async testConnection(): Promise<DatabaseResult<boolean>> {
    try {
      await this.db.execute(sql`SELECT 1`);
      this.logSuccess('testConnection', 'Database connection successful');
      return { success: true, data: true };
    } catch (error) {
      return this.handleError('testConnection', error);
    }
  }

  // Get database statistics
  async getStatistics(): Promise<DatabaseResult<{
    users: number;
    contactSubmissions: number;
    newsletterSubscriptions: number;
    workshopRegistrations: number;
  }>> {
    try {
      const [usersCount] = await this.db.select({ count: count() }).from(users);
      const [contactCount] = await this.db.select({ count: count() }).from(contactSubmissions);
      const [newsletterCount] = await this.db.select({ count: count() }).from(newsletterSubscriptions);
      const [workshopCount] = await this.db.select({ count: count() }).from(workshopRegistrations);

      const stats = {
        users: usersCount.count,
        contactSubmissions: contactCount.count,
        newsletterSubscriptions: newsletterCount.count,
        workshopRegistrations: workshopCount.count
      };

      this.logSuccess('getStatistics', `Stats retrieved: ${JSON.stringify(stats)}`);
      return { success: true, data: stats };
    } catch (error) {
      return this.handleError('getStatistics', error);
    }
  }
}

// Export singleton instance
let storageInstance: Storage | null = null;

export function createStorage(db: any): Storage {
  return new Storage(db);
}

export function getStorage(db: any): Storage {
  if (!storageInstance) {
    storageInstance = new Storage(db);
  }
  return storageInstance;
}

// Re-export schemas for convenience
export {
  insertUserSchema,
  insertContactSubmissionSchema,
  insertNewsletterSubscriptionSchema,
  insertWorkshopRegistrationSchema,
  updateUserSchema,
  updateContactSubmissionSchema,
  updateNewsletterSubscriptionSchema,
  updateWorkshopRegistrationSchema
};
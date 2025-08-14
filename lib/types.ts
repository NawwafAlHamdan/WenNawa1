import { z } from "zod";
import {
  users,
  contactSubmissions,
  newsletterSubscriptions,
  workshopRegistrations,
  insertUserSchema,
  selectUserSchema,
  insertContactSubmissionSchema,
  selectContactSubmissionSchema,
  insertNewsletterSubscriptionSchema,
  selectNewsletterSubscriptionSchema,
  insertWorkshopRegistrationSchema,
  selectWorkshopRegistrationSchema,
  updateUserSchema,
  updateContactSubmissionSchema,
  updateNewsletterSubscriptionSchema,
  updateWorkshopRegistrationSchema,
} from "./schema";

// Drizzle inferred types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type NewContactSubmission = typeof contactSubmissions.$inferInsert;

export type NewsletterSubscription = typeof newsletterSubscriptions.$inferSelect;
export type NewNewsletterSubscription = typeof newsletterSubscriptions.$inferInsert;

export type WorkshopRegistration = typeof workshopRegistrations.$inferSelect;
export type NewWorkshopRegistration = typeof workshopRegistrations.$inferInsert;

// Zod inferred types for validation
export type InsertUser = z.infer<typeof insertUserSchema>;
export type SelectUser = z.infer<typeof selectUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;

export type InsertContactSubmission = z.infer<typeof insertContactSubmissionSchema>;
export type SelectContactSubmission = z.infer<typeof selectContactSubmissionSchema>;
export type UpdateContactSubmission = z.infer<typeof updateContactSubmissionSchema>;

export type InsertNewsletterSubscription = z.infer<typeof insertNewsletterSubscriptionSchema>;
export type SelectNewsletterSubscription = z.infer<typeof selectNewsletterSubscriptionSchema>;
export type UpdateNewsletterSubscription = z.infer<typeof updateNewsletterSubscriptionSchema>;

export type InsertWorkshopRegistration = z.infer<typeof insertWorkshopRegistrationSchema>;
export type SelectWorkshopRegistration = z.infer<typeof selectWorkshopRegistrationSchema>;
export type UpdateWorkshopRegistration = z.infer<typeof updateWorkshopRegistrationSchema>;

// API Response types
export type ApiResponse<T = any> = {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  details?: any;
};

export type PaginationParams = {
  page?: number;
  limit?: number;
  offset?: number;
};

export type ContactSubmissionWithPagination = {
  submissions: ContactSubmission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type NewsletterSubscriptionWithPagination = {
  subscriptions: NewsletterSubscription[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type WorkshopRegistrationWithPagination = {
  registrations: WorkshopRegistration[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

// Form state types
export type FormStatus = "idle" | "loading" | "success" | "error";

export type ContactFormState = {
  status: FormStatus;
  message?: string;
  errors?: Record<string, string[]>;
};

export type NewsletterFormState = {
  status: FormStatus;
  message?: string;
  errors?: Record<string, string[]>;
};

export type WorkshopFormState = {
  status: FormStatus;
  message?: string;
  errors?: Record<string, string[]>;
};

// Database operation result types
export type DatabaseResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

export type BulkDeleteResult = {
  success: boolean;
  deletedCount: number;
  errors?: string[];
};

// Health check types
export type HealthCheckStatus = {
  status: "healthy" | "unhealthy";
  database: "connected" | "disconnected";
  smtp?: "connected" | "disconnected";
  timestamp: string;
  error?: string;
};

// Email types
export type EmailConfig = {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
};

export type EmailContent = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

export type WorkshopConfirmationEmailData = {
  name: string;
  email: string;
  phone: string;
  payment: string;
  bundle: string;
  friend1Name?: string;
  friend1Email?: string;
  friend1Phone?: string;
  friend2Name?: string;
  friend2Email?: string;
  friend2Phone?: string;
};
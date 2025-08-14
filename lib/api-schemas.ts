import { z } from 'zod';

// Contact submission validation schema
export const contactSubmissionApiSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .trim(),
  
  organization: z.string()
    .max(100, 'Organization must be less than 100 characters')
    .trim()
    .optional(),
  
  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters')
    .trim(),
  
  phone: z.string()
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Invalid phone number format')
    .optional(),
  
  interest: z.string()
    .min(1, 'Interest is required')
    .max(200, 'Interest must be less than 200 characters')
    .trim(),
  
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters')
    .trim()
});

// Newsletter subscription validation schema
export const newsletterSubscriptionApiSchema = z.object({
  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters')
    .trim()
});

// Workshop registration validation schema
export const workshopRegistrationApiSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .trim(),
  
  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters')
    .trim(),
  
  phone: z.string()
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Invalid phone number format'),
  
  payment: z.enum(['venue', 'online'], {
    errorMap: () => ({ message: 'Payment must be either "venue" or "online"' })
  }),
  
  bundle: z.enum(['89', '199'], {
    errorMap: () => ({ message: 'Bundle must be either "89" or "199"' })
  }),
  
  // Friend 1 details (optional but if provided, all fields are required)
  friend1Name: z.string()
    .max(100, 'Friend 1 name must be less than 100 characters')
    .trim()
    .optional(),
  
  friend1Email: z.string()
    .email('Invalid friend 1 email address')
    .max(255, 'Friend 1 email must be less than 255 characters')
    .trim()
    .optional(),
  
  friend1Phone: z.string()
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Invalid friend 1 phone number format')
    .optional(),
  
  // Friend 2 details (optional but if provided, all fields are required)
  friend2Name: z.string()
    .max(100, 'Friend 2 name must be less than 100 characters')
    .trim()
    .optional(),
  
  friend2Email: z.string()
    .email('Invalid friend 2 email address')
    .max(255, 'Friend 2 email must be less than 255 characters')
    .trim()
    .optional(),
  
  friend2Phone: z.string()
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Invalid friend 2 phone number format')
    .optional()
}).refine(
  // Ensure friend 1 fields are all provided or all empty
  data => {
    const friend1Fields = [data.friend1Name, data.friend1Email, data.friend1Phone];
    const friend1Provided = friend1Fields.filter(Boolean).length;
    return friend1Provided === 0 || friend1Provided === 3;
  },
  {
    message: 'Friend 1 details must be complete (name, email, phone) or completely omitted',
    path: ['friend1Name']
  }
).refine(
  // Ensure friend 2 fields are all provided or all empty
  data => {
    const friend2Fields = [data.friend2Name, data.friend2Email, data.friend2Phone];
    const friend2Provided = friend2Fields.filter(Boolean).length;
    return friend2Provided === 0 || friend2Provided === 3;
  },
  {
    message: 'Friend 2 details must be complete (name, email, phone) or completely omitted',
    path: ['friend2Name']
  }
);

// Common API response schemas
export const apiSuccessResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  timestamp: z.string(),
  data: z.any()
});

export const apiErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  message: z.string().optional(),
  details: z.array(z.string()).optional(),
  timestamp: z.string()
});

// Type exports
export type ContactSubmissionApi = z.infer<typeof contactSubmissionApiSchema>;
export type NewsletterSubscriptionApi = z.infer<typeof newsletterSubscriptionApiSchema>;
export type WorkshopRegistrationApi = z.infer<typeof workshopRegistrationApiSchema>;
export type ApiSuccessResponse = z.infer<typeof apiSuccessResponseSchema>;
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
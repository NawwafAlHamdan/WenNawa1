import { z } from 'zod';

// Client-side validation schemas (mirror API schemas)
export const contactFormSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .trim(),
  
  organization: z.string()
    .max(100, 'Organization must be less than 100 characters')
    .trim()
    .optional()
    .or(z.literal('')),
  
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters')
    .trim(),
  
  phone: z.string()
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Please enter a valid phone number (e.g., +1234567890)')
    .optional()
    .or(z.literal('')),
  
  interest: z.string()
    .min(1, 'Please select an area of interest')
    .max(200, 'Interest must be less than 200 characters')
    .trim(),
  
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters')
    .trim(),
});

export const workshopFormSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .trim(),
  
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters')
    .trim(),
  
  phone: z.string()
    .min(1, 'Phone number is required')
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Please enter a valid phone number (e.g., +1234567890)'),
  
  payment: z.enum(['venue', 'online'], {
    errorMap: () => ({ message: 'Please select a payment method' })
  }),
  
  bundle: z.enum(['89', '199'], {
    errorMap: () => ({ message: 'Please select a bundle' })
  }),
  
  // Friend 1 details (optional but if provided, all fields are required)
  friend1Name: z.string()
    .max(100, 'Friend 1 name must be less than 100 characters')
    .trim()
    .optional()
    .or(z.literal('')),
  
  friend1Email: z.string()
    .email('Please enter a valid email address for friend 1')
    .max(255, 'Friend 1 email must be less than 255 characters')
    .trim()
    .optional()
    .or(z.literal('')),
  
  friend1Phone: z.string()
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Please enter a valid phone number for friend 1')
    .optional()
    .or(z.literal('')),
  
  // Friend 2 details (optional but if provided, all fields are required)
  friend2Name: z.string()
    .max(100, 'Friend 2 name must be less than 100 characters')
    .trim()
    .optional()
    .or(z.literal('')),
  
  friend2Email: z.string()
    .email('Please enter a valid email address for friend 2')
    .max(255, 'Friend 2 email must be less than 255 characters')
    .trim()
    .optional()
    .or(z.literal('')),
  
  friend2Phone: z.string()
    .regex(/^[\+]?[1-9][\d]{6,14}$/, 'Please enter a valid phone number for friend 2')
    .optional()
    .or(z.literal(''))
}).refine(
  // Ensure friend 1 fields are all provided or all empty
  data => {
    const friend1Fields = [data.friend1Name, data.friend1Email, data.friend1Phone].filter(field => field && field.trim() !== '');
    return friend1Fields.length === 0 || friend1Fields.length === 3;
  },
  {
    message: 'Please fill in all friend 1 details (name, email, phone) or leave them all empty',
    path: ['friend1Name']
  }
).refine(
  // Ensure friend 2 fields are all provided or all empty
  data => {
    const friend2Fields = [data.friend2Name, data.friend2Email, data.friend2Phone].filter(field => field && field.trim() !== '');
    return friend2Fields.length === 0 || friend2Fields.length === 3;
  },
  {
    message: 'Please fill in all friend 2 details (name, email, phone) or leave them all empty',
    path: ['friend2Name']
  }
);

// Newsletter subscription schema (simple)
export const newsletterFormSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters')
    .trim()
});

// Type exports
export type ContactFormData = z.infer<typeof contactFormSchema>;
export type WorkshopFormData = z.infer<typeof workshopFormSchema>;
export type NewsletterFormData = z.infer<typeof newsletterFormSchema>;

// Interest options for contact form
export const INTEREST_OPTIONS = [
  { value: 'Web Development', label: 'Web Development' },
  { value: 'UI/UX Design', label: 'UI/UX Design' },
  { value: 'Consultation', label: 'Consultation' },
  { value: 'Workshop Training', label: 'Workshop Training' },
  { value: 'Other', label: 'Other' },
] as const;

// Payment and bundle options for workshop form
export const PAYMENT_OPTIONS = [
  { value: 'venue', label: 'In-Person (Venue)' },
  { value: 'online', label: 'Online' },
] as const;

export const BUNDLE_OPTIONS = [
  { value: '89', label: 'Basic Bundle - $89' },
  { value: '199', label: 'Premium Bundle - $199' },
] as const;
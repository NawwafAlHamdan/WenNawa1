import { pgTable, text, serial, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Users table (updated to match both old and new structure)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").unique(),
  email: varchar("email", { length: 64 }).unique(),
  password: varchar("password", { length: 64 }).notNull(),
});

// Contact submissions table
export const contactSubmissions = pgTable("contact_submissions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  organization: text("organization"),
  email: text("email").notNull(),
  phone: text("phone"),
  interest: text("interest").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Newsletter subscriptions table
export const newsletterSubscriptions = pgTable("newsletter_subscriptions", {
  id: serial("id").primaryKey(),
  email: text("email").unique().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Workshop registrations table
export const workshopRegistrations = pgTable("workshop_registrations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  payment: text("payment").notNull(), // 'venue' or 'online'
  bundle: text("bundle").notNull(), // '89' or '199'
  friend1Name: text("friend1_name"),
  friend1Email: text("friend1_email"),
  friend1Phone: text("friend1_phone"),
  friend2Name: text("friend2_name"),
  friend2Email: text("friend2_email"),
  friend2Phone: text("friend2_phone"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  username: z.string().min(3, "Username must be at least 3 characters").optional(),
}).pick({
  username: true,
  email: true,
  password: true,
});

export const selectUserSchema = createSelectSchema(users);

export const insertContactSubmissionSchema = createInsertSchema(contactSubmissions, {
  email: z.string().email("Invalid email address"),
  name: z.string().min(1, "Name is required"),
  interest: z.string().min(1, "Interest is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  phone: z.string().optional(),
  organization: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});

export const selectContactSubmissionSchema = createSelectSchema(contactSubmissions);

export const insertNewsletterSubscriptionSchema = createInsertSchema(newsletterSubscriptions, {
  email: z.string().email("Invalid email address"),
}).omit({
  id: true,
  createdAt: true,
});

export const selectNewsletterSubscriptionSchema = createSelectSchema(newsletterSubscriptions);

export const insertWorkshopRegistrationSchema = createInsertSchema(workshopRegistrations, {
  email: z.string().email("Invalid email address"),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  payment: z.enum(["venue", "online"], { message: "Payment must be 'venue' or 'online'" }),
  bundle: z.enum(["89", "199"], { message: "Bundle must be '89' or '199'" }),
  friend1Name: z.string().optional(),
  friend1Email: z.string().email("Invalid friend 1 email address").optional().or(z.literal("")),
  friend1Phone: z.string().optional(),
  friend2Name: z.string().optional(),
  friend2Email: z.string().email("Invalid friend 2 email address").optional().or(z.literal("")),
  friend2Phone: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});

export const selectWorkshopRegistrationSchema = createSelectSchema(workshopRegistrations);

// Update schemas for partial updates
export const updateUserSchema = insertUserSchema.partial();
export const updateContactSubmissionSchema = insertContactSubmissionSchema.partial();
export const updateNewsletterSubscriptionSchema = insertNewsletterSubscriptionSchema.partial();
export const updateWorkshopRegistrationSchema = insertWorkshopRegistrationSchema.partial();
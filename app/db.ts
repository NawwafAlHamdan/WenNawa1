import { drizzle } from 'drizzle-orm/postgres-js';
import { eq } from 'drizzle-orm';
import postgres from 'postgres';
import { genSaltSync, hashSync } from 'bcrypt-ts';
import {
  users,
  contactSubmissions,
  newsletterSubscriptions,
  workshopRegistrations,
} from '../lib/schema';

// Optionally, if not using email/pass login, you can
// use the Drizzle adapter for Auth.js / NextAuth
// https://authjs.dev/reference/adapter/drizzle

let client: postgres.Sql | null = null;
let db: ReturnType<typeof drizzle> | null = null;

function getDbConnection() {
  if (!process.env.POSTGRES_URL || process.env.POSTGRES_URL.trim() === '') {
    throw new Error('POSTGRES_URL environment variable is required');
  }
  
  if (!client) {
    client = postgres(`${process.env.POSTGRES_URL}?sslmode=require`);
    db = drizzle(client, {
      schema: {
        users,
        contactSubmissions,
        newsletterSubscriptions,
        workshopRegistrations,
      },
    });
  }
  
  return db!;
}

export async function getUser(email: string) {
  const database = getDbConnection();
  return await database.select().from(users).where(eq(users.email, email));
}

export async function createUser(email: string, password: string) {
  const database = getDbConnection();
  const salt = genSaltSync(10);
  const hash = hashSync(password, salt);

  return await database.insert(users).values({ email, password: hash });
}

// Export the client for raw SQL queries if needed (lazy)
export function getClient() {
  getDbConnection(); // Ensure connection is initialized
  return client!;
}

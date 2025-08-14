#!/usr/bin/env tsx
import { getClient } from '../app/db';

async function migrate() {
  console.log('🏁 Starting database migration...');
  
  const client = getClient();

  try {
    // Create users table (updated to support both username and email)
    await client`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE,
        email VARCHAR(64) UNIQUE,
        password VARCHAR(64) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('✅ Users table created/updated');

    // Create contact_submissions table
    await client`
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        organization TEXT,
        email TEXT NOT NULL,
        phone TEXT,
        interest TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `;
    console.log('✅ Contact submissions table created');

    // Create newsletter_subscriptions table
    await client`
      CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `;
    console.log('✅ Newsletter subscriptions table created');

    // Create workshop_registrations table
    await client`
      CREATE TABLE IF NOT EXISTS workshop_registrations (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        payment TEXT NOT NULL,
        bundle TEXT NOT NULL,
        friend1_name TEXT,
        friend1_email TEXT,
        friend1_phone TEXT,
        friend2_name TEXT,
        friend2_email TEXT,
        friend2_phone TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `;
    console.log('✅ Workshop registrations table created');

    // Create indexes for better performance
    await client`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS idx_contact_submissions_email ON contact_submissions(email);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at ON contact_submissions(created_at);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS idx_newsletter_subscriptions_email ON newsletter_subscriptions(email);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS idx_workshop_registrations_email ON workshop_registrations(email);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS idx_workshop_registrations_created_at ON workshop_registrations(created_at);
    `;
    console.log('✅ Database indexes created');

    console.log('🎉 Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  migrate();
}

export { migrate };
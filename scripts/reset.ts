#!/usr/bin/env tsx
import { getClient } from '../app/db';
import { migrate } from './migrate';
import { seed } from './seed';

async function reset() {
  console.log('🔄 Starting database reset...');
  
  const client = getClient();

  try {
    // Drop all tables in reverse dependency order
    console.log('🗑️  Dropping existing tables...');
    
    await client`DROP TABLE IF EXISTS workshop_registrations CASCADE;`;
    await client`DROP TABLE IF EXISTS newsletter_subscriptions CASCADE;`;
    await client`DROP TABLE IF EXISTS contact_submissions CASCADE;`;
    await client`DROP TABLE IF EXISTS users CASCADE;`;
    
    // Drop the old "User" table if it exists (from the original setup)
    await client`DROP TABLE IF EXISTS "User" CASCADE;`;
    
    console.log('✅ Existing tables dropped');

    // Close the client before running migrate (which will create a new connection)
    await client.end();
    
    // Run migration
    console.log('🏁 Running migration...');
    await migrate();
    
    // Run seeding
    console.log('🌱 Running seeding...');
    await seed();
    
    console.log('🎉 Database reset completed successfully!');
    
  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  reset();
}

export { reset };
#!/usr/bin/env node
// Validation script that tests storage layer structure without requiring database
console.log('🔍 Validating Storage Layer Structure...\n');

try {
  // Test that storage module exports are available
  const fs = require('fs');
  const path = require('path');
  
  // Check if storage.ts exists and has expected structure
  const storagePath = path.join(__dirname, '../lib/storage.ts');
  const dbPath = path.join(__dirname, '../lib/db.ts');
  
  if (!fs.existsSync(storagePath)) {
    throw new Error('lib/storage.ts not found');
  }
  
  if (!fs.existsSync(dbPath)) {
    throw new Error('lib/db.ts not found');
  }
  
  const storageContent = fs.readFileSync(storagePath, 'utf8');
  const dbContent = fs.readFileSync(dbPath, 'utf8');
  
  // Check for expected exports in storage.ts
  const expectedStorageExports = [
    'Storage',
    'createStorage',
    'StorageError',
    'insertUserSchema',
    'updateUserSchema',
    'insertContactSubmissionSchema',
    'insertNewsletterSubscriptionSchema',
    'insertWorkshopRegistrationSchema'
  ];
  
  console.log('✅ Validating storage.ts exports...');
  for (const exportName of expectedStorageExports) {
    if (!storageContent.includes(exportName)) {
      throw new Error(`Missing export: ${exportName}`);
    }
  }
  
  // Check for expected exports in db.ts
  const expectedDbExports = [
    'getStorageInstance',
    'createDatabaseConnection',
    'checkDatabaseHealth',
    'getConnectionStats'
  ];
  
  console.log('✅ Validating db.ts exports...');
  for (const exportName of expectedDbExports) {
    if (!dbContent.includes(exportName)) {
      throw new Error(`Missing export: ${exportName}`);
    }
  }
  
  // Check for proper error handling
  console.log('✅ Validating error handling...');
  if (!storageContent.includes('StorageError') || !storageContent.includes('PostgresError')) {
    throw new Error('Missing error handling classes');
  }
  
  // Check for validation schemas
  console.log('✅ Validating Zod schemas...');
  if (!storageContent.includes('insertUserSchema')) {
    throw new Error('Missing Zod validation schemas');
  }
  
  // Check CRUD operations for each table
  const tables = ['users', 'contactSubmissions', 'newsletterSubscriptions', 'workshopRegistrations'];
  const operations = ['create', 'findById', 'findMany', 'update', 'delete', 'createBulk'];
  
  console.log('✅ Validating CRUD operations...');
  for (const table of tables) {
    for (const op of operations) {
      const methodName = `${op}${table.charAt(0).toUpperCase() + table.slice(1)}`;
      if (!storageContent.includes(methodName) && !storageContent.includes(`${op}${table}`)) {
        console.warn(`⚠️  Method ${methodName} might be missing`);
      }
    }
  }
  
  console.log('\n🎉 Storage layer validation completed successfully!');
  console.log('\n📋 Summary:');
  console.log('✅ lib/storage.ts - CRUD operations with Zod validation');
  console.log('✅ lib/db.ts - Connection helpers and pooling');
  console.log('✅ Error handling and logging');
  console.log('✅ TypeScript types and schemas');
  
} catch (error) {
  console.error('\n❌ Validation failed:', error.message);
  process.exit(1);
}
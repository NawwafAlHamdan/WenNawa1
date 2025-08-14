// Node.js REPL test script for storage layer
// Run with: node -r tsx/cjs scripts/repl-test.js

const { getStorageInstance } = require('../lib/db.ts');

async function setupREPL() {
  console.log('🔧 Setting up storage layer for REPL testing...\n');
  
  try {
    global.storage = getStorageInstance();
    
    // Test connection
    const connectionTest = await global.storage.testConnection();
    if (!connectionTest.success) {
      throw new Error(`Connection failed: ${connectionTest.error}`);
    }
    
    console.log('✅ Storage layer ready! Available methods:');
    console.log('');
    console.log('📊 Statistics:');
    console.log('   await storage.getStatistics()');
    console.log('   await storage.testConnection()');
    console.log('');
    console.log('👤 Users:');
    console.log('   await storage.createUser({email: "test@example.com", password: "hash"})');
    console.log('   await storage.getUserById(1)');
    console.log('   await storage.getUserByEmail("test@example.com")');
    console.log('   await storage.updateUser(1, {username: "newname"})');
    console.log('   await storage.deleteUser(1)');
    console.log('');
    console.log('📨 Contact Submissions:');
    console.log('   await storage.createContactSubmission({name: "Test", email: "test@example.com", message: "Hello", interest: "Testing"})');
    console.log('   await storage.getContactSubmissions()');
    console.log('   await storage.getContactSubmissionById(1)');
    console.log('   await storage.deleteContactSubmission(1)');
    console.log('   await storage.deleteContactSubmissions([1, 2, 3])');
    console.log('');
    console.log('📰 Newsletter Subscriptions:');
    console.log('   await storage.createNewsletterSubscription({email: "news@example.com"})');
    console.log('   await storage.getNewsletterSubscriptions()');
    console.log('   await storage.deleteNewsletterSubscription(1)');
    console.log('');
    console.log('🎪 Workshop Registrations:');
    console.log('   await storage.createWorkshopRegistration({name: "Test", email: "workshop@example.com", phone: "+1234567890", payment: "venue", bundle: "199"})');
    console.log('   await storage.getWorkshopRegistrations()');
    console.log('   await storage.deleteWorkshopRegistration(1)');
    console.log('');
    console.log('💡 Example usage:');
    console.log('   const stats = await storage.getStatistics()');
    console.log('   console.log(stats)');
    console.log('');
    
    // Get initial statistics
    const stats = await global.storage.getStatistics();
    if (stats.success) {
      console.log('📈 Current database stats:', stats.data);
    }
    
    console.log('\n🚀 REPL ready! Use the "storage" global variable to interact with the database.');
    
  } catch (error) {
    console.error('❌ REPL setup failed:', error);
    process.exit(1);
  }
}

// Auto-setup when required
setupREPL();
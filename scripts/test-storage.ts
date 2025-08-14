#!/usr/bin/env tsx
import { getStorageInstance, checkDatabaseHealth, getConnectionStats } from '../lib/db';

async function testStorage() {
  console.log('🧪 Testing Storage Layer...\n');

  try {
    // Test database health
    console.log('1. Testing database connection...');
    const healthCheck = await checkDatabaseHealth();
    if (!healthCheck.healthy) {
      throw new Error(`Database health check failed: ${healthCheck.error}`);
    }
    console.log(`✅ Database healthy (${healthCheck.latency}ms latency)\n`);

    // Get storage instance
    const storage = getStorageInstance();
    
    if (!storage) {
      console.log('❌ Storage not available - database configuration missing');
      console.log('💡 Set POSTGRES_URL environment variable to run this test');
      return;
    }

    // Test connection
    console.log('2. Testing storage connection...');
    const connectionTest = await storage.testConnection();
    if (!connectionTest.success) {
      throw new Error(`Storage connection failed: ${connectionTest.error}`);
    }
    console.log('✅ Storage connection successful\n');

    // Get statistics
    console.log('3. Getting database statistics...');
    const statsResult = await storage.getStatistics();
    if (statsResult.success && statsResult.data) {
      console.log('📊 Current database statistics:');
      console.log(`   Users: ${statsResult.data.users}`);
      console.log(`   Contact Submissions: ${statsResult.data.contactSubmissions}`);
      console.log(`   Newsletter Subscriptions: ${statsResult.data.newsletterSubscriptions}`);
      console.log(`   Workshop Registrations: ${statsResult.data.workshopRegistrations}\n`);
    }

    // Test user operations
    console.log('4. Testing user operations...');
    
    // Create test user
    const userResult = await storage.createUser({
      email: `test-${Date.now()}@example.com`,
      username: `testuser${Date.now()}`,
      password: 'hashedpassword123'
    });
    
    if (!userResult.success || !userResult.data) {
      throw new Error(`Create user failed: ${userResult.error}`);
    }
    
    const userId = userResult.data.id;
    console.log(`✅ Created user with ID: ${userId}`);
    
    // Get user by ID
    const getUserResult = await storage.getUserById(userId);
    if (!getUserResult.success || !getUserResult.data) {
      throw new Error(`Get user failed: ${getUserResult.error}`);
    }
    console.log(`✅ Retrieved user: ${getUserResult.data.email}`);
    
    // Update user
    const updateResult = await storage.updateUser(userId, {
      username: `updated${Date.now()}`
    });
    if (!updateResult.success) {
      throw new Error(`Update user failed: ${updateResult.error}`);
    }
    console.log(`✅ Updated user username: ${updateResult.data?.username}`);

    // Test contact submission operations
    console.log('\n5. Testing contact submission operations...');
    
    const contactResult = await storage.createContactSubmission({
      name: 'Test User',
      email: `contact-${Date.now()}@example.com`,
      message: 'This is a test message',
      interest: 'Testing',
      organization: 'Test Org',
      phone: '+1234567890'
    });
    
    if (!contactResult.success || !contactResult.data) {
      throw new Error(`Create contact submission failed: ${contactResult.error}`);
    }
    
    const contactId = contactResult.data.id;
    console.log(`✅ Created contact submission with ID: ${contactId}`);

    // Test newsletter subscription operations
    console.log('\n6. Testing newsletter subscription operations...');
    
    const newsletterResult = await storage.createNewsletterSubscription({
      email: `newsletter-${Date.now()}@example.com`
    });
    
    if (!newsletterResult.success || !newsletterResult.data) {
      throw new Error(`Create newsletter subscription failed: ${newsletterResult.error}`);
    }
    
    const newsletterId = newsletterResult.data.id;
    console.log(`✅ Created newsletter subscription with ID: ${newsletterId}`);

    // Test workshop registration operations
    console.log('\n7. Testing workshop registration operations...');
    
    const workshopResult = await storage.createWorkshopRegistration({
      name: 'Workshop Test User',
      email: `workshop-${Date.now()}@example.com`,
      phone: '+1234567890',
      payment: 'venue',
      bundle: '199',
      friend1Name: 'Friend One',
      friend1Email: 'friend1@example.com',
      friend1Phone: '+0987654321'
    });
    
    if (!workshopResult.success || !workshopResult.data) {
      throw new Error(`Create workshop registration failed: ${workshopResult.error}`);
    }
    
    const workshopId = workshopResult.data.id;
    console.log(`✅ Created workshop registration with ID: ${workshopId}`);

    // Test pagination
    console.log('\n8. Testing pagination...');
    
    const paginatedContacts = await storage.getContactSubmissions({ page: 1, limit: 5 });
    if (!paginatedContacts.success || !paginatedContacts.data) {
      throw new Error(`Get paginated contacts failed: ${paginatedContacts.error}`);
    }
    
    console.log(`✅ Retrieved ${paginatedContacts.data.submissions.length} contact submissions (page 1)`);
    console.log(`   Total: ${paginatedContacts.data.total}, Pages: ${paginatedContacts.data.totalPages}`);

    // Test bulk operations
    console.log('\n9. Testing bulk delete operations...');
    
    // Create multiple contacts for bulk delete test
    const bulkContacts = [];
    for (let i = 0; i < 3; i++) {
      const result = await storage.createContactSubmission({
        name: `Bulk Test ${i}`,
        email: `bulk-${i}-${Date.now()}@example.com`,
        message: `Bulk test message ${i}`,
        interest: 'Bulk Testing'
      });
      if (result.success && result.data) {
        bulkContacts.push(result.data.id);
      }
    }
    
    console.log(`✅ Created ${bulkContacts.length} contacts for bulk delete test`);
    
    // Bulk delete
    const bulkDeleteResult = await storage.deleteContactSubmissions(bulkContacts);
    if (!bulkDeleteResult.success || !bulkDeleteResult.data) {
      throw new Error(`Bulk delete failed: ${bulkDeleteResult.error}`);
    }
    
    console.log(`✅ Bulk deleted ${bulkDeleteResult.data.deletedCount} contact submissions`);

    // Cleanup test data
    console.log('\n10. Cleaning up test data...');
    
    await storage.deleteUser(userId);
    await storage.deleteContactSubmission(contactId);
    await storage.deleteNewsletterSubscription(newsletterId);
    await storage.deleteWorkshopRegistration(workshopId);
    
    console.log('✅ Cleaned up test data');

    // Connection stats
    console.log('\n11. Connection statistics:');
    const stats = getConnectionStats();
    console.log(`   Max connections: ${stats.totalConnections}`);
    console.log(`   Active connections: ${stats.activeConnections}`);
    console.log(`   Idle connections: ${stats.idleConnections}`);

    console.log('\n🎉 All storage layer tests passed successfully!');

  } catch (error) {
    console.error('\n❌ Storage test failed:', error);
    process.exit(1);
  } finally {
    // Close connections
    const { closeDatabaseConnection } = await import('../lib/db');
    await closeDatabaseConnection();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  testStorage();
}

export { testStorage };
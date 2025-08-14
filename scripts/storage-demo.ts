#!/usr/bin/env tsx
import { getStorageInstance } from '../lib/db';

// Demo script showing storage layer usage
async function demoStorage() {
  console.log('🎬 Storage Layer Demo\n');

  try {
    const storage = getStorageInstance();
    
    if (!storage) {
      console.log('❌ Storage not available - database configuration missing');
      console.log('💡 Set POSTGRES_URL environment variable to run this demo');
      return;
    }

    console.log('='.repeat(60));
    console.log('1. CREATING SAMPLE DATA');
    console.log('='.repeat(60));

    // Create a user
    console.log('\n📝 Creating a user...');
    const userResult = await storage.createUser({
      email: 'demo@example.com',
      username: 'demouser',
      password: 'hashedpassword123'
    });
    
    if (userResult.success && userResult.data) {
      console.log(`✅ User created: ${userResult.data.email} (ID: ${userResult.data.id})`);
    }

    // Create contact submissions
    console.log('\n📧 Creating contact submissions...');
    const contacts = [
      { name: 'John Doe', email: 'john@company.com', message: 'Interested in web development services', interest: 'Web Development', organization: 'Tech Corp' },
      { name: 'Jane Smith', email: 'jane@startup.com', message: 'Need help with mobile app design', interest: 'Mobile App', organization: 'StartupXYZ' },
      { name: 'Bob Wilson', email: 'bob@agency.com', message: 'Looking for consultation on digital transformation', interest: 'Consultation' }
    ];

    for (const contact of contacts) {
      const result = await storage.createContactSubmission(contact);
      if (result.success && result.data) {
        console.log(`✅ Contact created: ${result.data.name} - ${result.data.interest}`);
      }
    }

    // Create newsletter subscriptions
    console.log('\n📰 Creating newsletter subscriptions...');
    const newsletters = ['subscriber1@example.com', 'subscriber2@example.com', 'subscriber3@example.com'];
    
    for (const email of newsletters) {
      const result = await storage.createNewsletterSubscription({ email });
      if (result.success && result.data) {
        console.log(`✅ Newsletter subscription: ${result.data.email}`);
      }
    }

    // Create workshop registrations
    console.log('\n🎪 Creating workshop registrations...');
    const workshops = [
      { 
        name: 'Alice Johnson', 
        email: 'alice@example.com', 
        phone: '+1234567890', 
        payment: 'venue' as const, 
        bundle: '199' as const,
        friend1Name: 'Bob Friend',
        friend1Email: 'bob.friend@example.com'
      },
      { 
        name: 'Charlie Brown', 
        email: 'charlie@example.com', 
        phone: '+0987654321', 
        payment: 'online' as const, 
        bundle: '89' as const
      }
    ];

    for (const workshop of workshops) {
      const result = await storage.createWorkshopRegistration(workshop);
      if (result.success && result.data) {
        console.log(`✅ Workshop registration: ${result.data.name} - ${result.data.payment} (${result.data.bundle})`);
      }
    }

    console.log('\n='.repeat(60));
    console.log('2. READING DATA WITH PAGINATION');
    console.log('='.repeat(60));

    // Get paginated contact submissions
    console.log('\n📋 Fetching contact submissions (page 1, limit 2)...');
    const contactsResult = await storage.getContactSubmissions({ page: 1, limit: 2 });
    
    if (contactsResult.success && contactsResult.data) {
      console.log(`📊 Found ${contactsResult.data.total} total submissions`);
      console.log(`📄 Page ${contactsResult.data.page} of ${contactsResult.data.totalPages}`);
      
      contactsResult.data.submissions.forEach((submission, index) => {
        console.log(`   ${index + 1}. ${submission.name} (${submission.email}) - ${submission.interest}`);
      });
    }

    // Get newsletter subscriptions
    console.log('\n📮 Fetching newsletter subscriptions...');
    const newsletterResult = await storage.getNewsletterSubscriptions({ limit: 10 });
    
    if (newsletterResult.success && newsletterResult.data) {
      console.log(`📊 Found ${newsletterResult.data.total} newsletter subscribers`);
      
      newsletterResult.data.subscriptions.forEach((sub, index) => {
        console.log(`   ${index + 1}. ${sub.email}`);
      });
    }

    console.log('\n='.repeat(60));
    console.log('3. DATABASE STATISTICS');
    console.log('='.repeat(60));

    const statsResult = await storage.getStatistics();
    if (statsResult.success && statsResult.data) {
      console.log('\n📈 Current database statistics:');
      console.log(`   👤 Users: ${statsResult.data.users}`);
      console.log(`   📧 Contact Submissions: ${statsResult.data.contactSubmissions}`);
      console.log(`   📰 Newsletter Subscriptions: ${statsResult.data.newsletterSubscriptions}`);
      console.log(`   🎪 Workshop Registrations: ${statsResult.data.workshopRegistrations}`);
    }

    console.log('\n='.repeat(60));
    console.log('4. SEARCH AND UPDATE OPERATIONS');
    console.log('='.repeat(60));

    // Find user by email and update
    console.log('\n🔍 Finding user by email...');
    const foundUserResult = await storage.getUserByEmail('demo@example.com');
    
    if (foundUserResult.success && foundUserResult.data) {
      const user = foundUserResult.data;
      console.log(`✅ Found user: ${user.email} (Username: ${user.username})`);
      
      // Update username
      console.log('✏️ Updating username...');
      const updateResult = await storage.updateUser(user.id, { username: 'updated_demo_user' });
      
      if (updateResult.success && updateResult.data) {
        console.log(`✅ Updated username to: ${updateResult.data.username}`);
      }
    }

    console.log('\n='.repeat(60));
    console.log('5. ERROR HANDLING DEMONSTRATION');
    console.log('='.repeat(60));

    // Try to create duplicate email (should fail)
    console.log('\n⚠️ Attempting to create duplicate user email...');
    const duplicateResult = await storage.createUser({
      email: 'demo@example.com', // Same email as before
      username: 'another_user',
      password: 'password123'
    });

    if (!duplicateResult.success) {
      console.log(`❌ Expected error: ${duplicateResult.error}`);
    }

    // Try to get non-existent record
    console.log('\n🔍 Attempting to get non-existent user...');
    const nonExistentResult = await storage.getUserById(99999);
    
    if (nonExistentResult.success) {
      console.log(`ℹ️ User 99999: ${nonExistentResult.data ? 'Found' : 'Not found'}`);
    }

    console.log('\n🎉 Demo completed successfully!');

  } catch (error) {
    console.error('\n❌ Demo failed:', error);
  } finally {
    // Close connections
    const { closeDatabaseConnection } = await import('../lib/db');
    await closeDatabaseConnection();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  demoStorage();
}

export { demoStorage };
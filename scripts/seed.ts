#!/usr/bin/env tsx
import { getClient } from '../app/db';
import { drizzle } from 'drizzle-orm/postgres-js';
import { 
  users, 
  contactSubmissions, 
  newsletterSubscriptions, 
  workshopRegistrations 
} from '../lib/schema';
import { genSaltSync, hashSync } from 'bcrypt-ts';

async function seed() {
  console.log('🌱 Starting database seeding...');
  
  const client = getClient();
  const db = drizzle(client, {
    schema: {
      users,
      contactSubmissions,
      newsletterSubscriptions,
      workshopRegistrations,
    }
  });

  try {
    // Create test user
    const testUserEmail = 'admin@example.com';
    const testPassword = 'password123';
    const salt = genSaltSync(10);
    const hashedPassword = hashSync(testPassword, salt);

    // Check if test user already exists
    const existingUser = await db.select().from(users).where(eq(users.email, testUserEmail));
    
    if (existingUser.length === 0) {
      await db.insert(users).values({
        username: 'admin',
        email: testUserEmail,
        password: hashedPassword,
      });
      console.log('✅ Test user created:', testUserEmail);
    } else {
      console.log('ℹ️  Test user already exists:', testUserEmail);
    }

    // Seed contact submissions
    const contactSubmissionsData = [
      {
        name: 'John Doe',
        organization: 'Tech Corp',
        email: 'john@techcorp.com',
        phone: '+966501234567',
        interest: 'Web Development',
        message: 'I am interested in your web development services. Please contact me for more details.',
      },
      {
        name: 'Jane Smith',
        organization: 'Design Studio',
        email: 'jane@designstudio.com',
        phone: '+966501234568',
        interest: 'UI/UX Design',
        message: 'Looking for a UI/UX designer for our upcoming project. Would love to discuss.',
      },
      {
        name: 'Ahmed Al-Rashid',
        email: 'ahmed@example.com',
        phone: '+966501234569',
        interest: 'Consultation',
        message: 'Need consultation on digital transformation for my business.',
      },
    ];

    for (const submission of contactSubmissionsData) {
      await db.insert(contactSubmissions).values(submission).onConflictDoNothing();
    }
    console.log('✅ Contact submissions seeded');

    // Seed newsletter subscriptions
    const newsletterData = [
      { email: 'subscriber1@example.com' },
      { email: 'subscriber2@example.com' },
      { email: 'subscriber3@example.com' },
      { email: 'newsletter.fan@example.com' },
      { email: 'updates@example.com' },
    ];

    for (const subscription of newsletterData) {
      await db.insert(newsletterSubscriptions).values(subscription).onConflictDoNothing();
    }
    console.log('✅ Newsletter subscriptions seeded');

    // Seed workshop registrations
    const workshopData = [
      {
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        phone: '+966501234570',
        payment: 'venue',
        bundle: '199',
        friend1Name: 'Mike Wilson',
        friend1Email: 'mike@example.com',
        friend1Phone: '+966501234571',
      },
      {
        name: 'Omar Al-Fahad',
        email: 'omar@example.com',
        phone: '+966501234572',
        payment: 'online',
        bundle: '89',
      },
      {
        name: 'Lisa Chen',
        email: 'lisa@example.com',
        phone: '+966501234573',
        payment: 'venue',
        bundle: '199',
        friend1Name: 'David Kim',
        friend1Email: 'david@example.com',
        friend1Phone: '+966501234574',
        friend2Name: 'Emma Davis',
        friend2Email: 'emma@example.com',
        friend2Phone: '+966501234575',
      },
    ];

    for (const registration of workshopData) {
      await db.insert(workshopRegistrations).values(registration).onConflictDoNothing();
    }
    console.log('✅ Workshop registrations seeded');

    console.log('🎉 Database seeding completed successfully!');
    console.log(`📧 Test user credentials:`);
    console.log(`   Email: ${testUserEmail}`);
    console.log(`   Password: ${testPassword}`);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Import eq from drizzle-orm for the existing user check
import { eq } from 'drizzle-orm';

if (import.meta.url === `file://${process.argv[1]}`) {
  seed();
}

export { seed };
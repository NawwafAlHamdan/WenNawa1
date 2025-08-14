#!/usr/bin/env node
// Demo showing storage layer functionality (without actual database)
console.log('🎬 Storage Layer Functionality Demo\n');

// Mock database implementation for demonstration
class MockDb {
  constructor() {
    this.data = {
      users: [],
      contactSubmissions: [],
      newsletterSubscriptions: [],
      workshopRegistrations: []
    };
    this.nextId = 1;
  }

  insert(table) {
    return {
      values: (data) => ({
        returning: () => {
          const record = { id: this.nextId++, ...data, createdAt: new Date(), updatedAt: new Date() };
          this.data[table.name] = this.data[table.name] || [];
          this.data[table.name].push(record);
          return [record];
        }
      })
    };
  }

  select() {
    return {
      from: (table) => ({
        where: (condition) => {
          // Simple mock - return first record
          const records = this.data[table.name] || [];
          return records.slice(0, 1);
        },
        orderBy: () => ({
          limit: (limit) => ({
            offset: (offset) => this.data[table.name] || []
          })
        }),
        limit: (limit) => ({
          offset: (offset) => this.data[table.name] || []
        })
      })
    };
  }

  update(table) {
    return {
      set: (data) => ({
        where: (condition) => ({
          returning: () => {
            const records = this.data[table.name] || [];
            if (records.length > 0) {
              records[0] = { ...records[0], ...data, updatedAt: new Date() };
              return [records[0]];
            }
            return [];
          }
        })
      })
    };
  }

  delete(table) {
    return {
      where: (condition) => ({
        returning: (fields) => {
          const records = this.data[table.name] || [];
          const deleted = records.splice(0, 1);
          return deleted.map(r => ({ id: r.id }));
        }
      })
    };
  }

  execute(query) {
    return Promise.resolve([{ result: 1 }]);
  }
}

// Mock schema objects
const mockTables = {
  users: { name: 'users' },
  contactSubmissions: { name: 'contactSubmissions' },
  newsletterSubscriptions: { name: 'newsletterSubscriptions' },
  workshopRegistrations: { name: 'workshopRegistrations' }
};

// Mock schema validation (just return the input)
const mockSchemas = {
  insertUserSchema: { parse: (data) => data },
  updateUserSchema: { parse: (data) => data },
  insertContactSubmissionSchema: { parse: (data) => data },
  updateContactSubmissionSchema: { parse: (data) => data },
  insertNewsletterSubscriptionSchema: { parse: (data) => data },
  updateNewsletterSubscriptionSchema: { parse: (data) => data },
  insertWorkshopRegistrationSchema: { parse: (data) => data },
  updateWorkshopRegistrationSchema: { parse: (data) => data }
};

// Simple Storage class for demo
class Storage {
  constructor(db) {
    this.db = db;
  }

  async createUser(data) {
    try {
      const validated = mockSchemas.insertUserSchema.parse(data);
      const [user] = await this.db.insert(mockTables.users).values(validated).returning();
      console.log(`✅ Created user: ${user.email}`);
      return { success: true, data: user };
    } catch (error) {
      console.error(`❌ Error creating user:`, error.message);
      return { success: false, error: error.message };
    }
  }

  async createContactSubmission(data) {
    try {
      const validated = mockSchemas.insertContactSubmissionSchema.parse(data);
      const [submission] = await this.db.insert(mockTables.contactSubmissions).values(validated).returning();
      console.log(`✅ Created contact submission from: ${submission.email}`);
      return { success: true, data: submission };
    } catch (error) {
      console.error(`❌ Error creating contact submission:`, error.message);
      return { success: false, error: error.message };
    }
  }

  async createNewsletterSubscription(data) {
    try {
      const validated = mockSchemas.insertNewsletterSubscriptionSchema.parse(data);
      const [subscription] = await this.db.insert(mockTables.newsletterSubscriptions).values(validated).returning();
      console.log(`✅ Created newsletter subscription: ${subscription.email}`);
      return { success: true, data: subscription };
    } catch (error) {
      console.error(`❌ Error creating newsletter subscription:`, error.message);
      return { success: false, error: error.message };
    }
  }

  async createWorkshopRegistration(data) {
    try {
      const validated = mockSchemas.insertWorkshopRegistrationSchema.parse(data);
      const [registration] = await this.db.insert(mockTables.workshopRegistrations).values(validated).returning();
      console.log(`✅ Created workshop registration: ${registration.email}`);
      return { success: true, data: registration };
    } catch (error) {
      console.error(`❌ Error creating workshop registration:`, error.message);
      return { success: false, error: error.message };
    }
  }
}

async function runDemo() {
  const mockDb = new MockDb();
  const storage = new Storage(mockDb);

  console.log('1️⃣ Testing User Operations:');
  await storage.createUser({
    email: 'test@example.com',
    username: 'testuser',
    name: 'Test User'
  });

  console.log('\n2️⃣ Testing Contact Submission Operations:');
  await storage.createContactSubmission({
    name: 'John Doe',
    email: 'john@example.com',
    subject: 'Test Subject',
    message: 'This is a test message'
  });

  console.log('\n3️⃣ Testing Newsletter Subscription Operations:');
  await storage.createNewsletterSubscription({
    email: 'subscriber@example.com'
  });

  console.log('\n4️⃣ Testing Workshop Registration Operations:');
  await storage.createWorkshopRegistration({
    name: 'Workshop Attendee',
    email: 'attendee@example.com',
    phone: '+1234567890',
    payment: 'venue',
    bundle: '199'
  });

  console.log('\n🎉 Demo completed successfully!');
  console.log('\n📊 Mock Database State:');
  console.log('Users:', mockDb.data.users.length);
  console.log('Contact Submissions:', mockDb.data.contactSubmissions.length);
  console.log('Newsletter Subscriptions:', mockDb.data.newsletterSubscriptions.length);
  console.log('Workshop Registrations:', mockDb.data.workshopRegistrations.length);
}

runDemo().catch(console.error);
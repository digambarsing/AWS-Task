import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../src/config/db.js';
import User from '../src/models/User.js';
import BillingRecord from '../src/models/BillingRecord.js';
import BillingAccount from '../src/models/BillingAccount.js';
import { addDays } from 'date-fns';

dotenv.config();

async function seedDatabase() {
  try {
    await connectDB();
    console.log('[v0] Connected to database');

    // Clear existing data
    await User.deleteMany({});
    await BillingRecord.deleteMany({});
    await BillingAccount.deleteMany({});
    console.log('[v0] Cleared existing data');

    // Create demo user
    const demoUser = await User.create({
      email: 'demo@example.com',
      password: 'demo123',
      firstName: 'Demo',
      lastName: 'User',
    });
    console.log('[v0] Created demo user:', demoUser.email);

    // Create billing account
    const account = await BillingAccount.create({
      userId: demoUser._id,
      accountId: '123456789012',
      accountName: 'Production Account',
      status: 'active',
      lastSyncDate: new Date(),
      totalCost: 1500,
      estimatedMonthlyCost: 4500,
      services: [
        { serviceName: 'EC2', cost: 600, percentage: 40 },
        { serviceName: 'RDS', cost: 450, percentage: 30 },
        { serviceName: 'S3', cost: 225, percentage: 15 },
        { serviceName: 'Lambda', cost: 150, percentage: 10 },
        { serviceName: 'Other', cost: 75, percentage: 5 },
      ],
    });
    console.log('[v0] Created billing account:', account.accountName);

    // Create sample billing records
    const services = ['EC2', 'RDS', 'S3', 'Lambda', 'CloudFront', 'ElastiCache'];
    const regions = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1'];
    const records = [];

    for (let i = 0; i < 30; i++) {
      const date = addDays(new Date(), -i);
      
      services.forEach((service) => {
        regions.forEach((region) => {
          records.push({
            userId: demoUser._id,
            accountId: account.accountId,
            date,
            service,
            region,
            cost: Math.random() * 100 + 10,
            usageAmount: Math.random() * 1000,
            usageUnit: service === 'EC2' ? 'hours' : 'GB',
            description: `${service} usage in ${region}`,
          });
        });
      });
    }

    await BillingRecord.insertMany(records);
    console.log(`[v0] Created ${records.length} billing records`);

    console.log('[v0] Database seeding completed successfully!');
    console.log('[v0] Demo account ready:');
    console.log('     Email: demo@example.com');
    console.log('     Password: demo123');

  } catch (error) {
    console.error('[v0] Seeding error:', error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

seedDatabase();

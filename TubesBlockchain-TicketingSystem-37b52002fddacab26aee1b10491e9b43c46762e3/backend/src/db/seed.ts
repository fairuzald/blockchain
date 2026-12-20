import { db } from './index';
import { userAnalytics, users } from './schema';

async function seed() {
  console.log('Seeding database...');

  try {
    // Create admin user
    const adminPassword = await Bun.password.hash('admin123', {
      algorithm: 'bcrypt',
    });

    await db.insert(users).values({
      id: 'admin-user-001',
      walletAddress: '0x0000000000000000000000000000000000000001',
      email: 'admin@ticketing.com',
      passwordHash: adminPassword,
      fullName: 'System Administrator',
      displayName: 'Admin',
      role: 'ADMIN',
      phone: '+1234567890',
    });

    await db.insert(userAnalytics).values({
      userId: 'admin-user-001',
    });

    console.log('Admin user created:');
    console.log('   Email: admin@ticketing.com');
    console.log('   Password: admin123');

    // Create test buyer
    const buyerPassword = await Bun.password.hash('buyer123', {
      algorithm: 'bcrypt',
    });

    await db.insert(users).values({
      id: 'test-buyer-001',
      walletAddress: '0x0000000000000000000000000000000000000002',
      email: 'buyer@test.com',
      passwordHash: buyerPassword,
      fullName: 'Test Buyer',
      displayName: 'Buyer',
      role: 'BUYER',
    });

    await db.insert(userAnalytics).values({
      userId: 'test-buyer-001',
    });

    console.log('Test buyer created:');
    console.log('   Email: buyer@test.com');
    console.log('   Password: buyer123');

    // Create test organizer
    const organizerPassword = await Bun.password.hash('organizer123', {
      algorithm: 'bcrypt',
    });

    await db.insert(users).values({
      id: 'test-organizer-001',
      walletAddress: '0x0000000000000000000000000000000000000003',
      email: 'organizer@test.com',
      passwordHash: organizerPassword,
      fullName: 'Test Organizer',
      displayName: 'Organizer',
      role: 'ORGANIZER',
    });

    await db.insert(userAnalytics).values({
      userId: 'test-organizer-001',
    });

    console.log('Test organizer created:');
    console.log('   Email: organizer@test.com');
    console.log('   Password: organizer123');

    console.log('');
    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  }
}

seed()
  .then(() => {
    console.log('Exiting...');
    process.exit(0);
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

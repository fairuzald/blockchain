import { db } from './index';
import { categories, userAnalytics, users } from './schema';

async function seed() {
  console.log('Seeding database...');

  try {
    // Seed Categories
    console.log('Seeding categories...');
    const categoriesData = [
      {
        id: 'cat-music',
        name: 'Music',
        iconUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745',
      },
      {
        id: 'cat-sports',
        name: 'Sports',
        iconUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211',
      },
      {
        id: 'cat-arts',
        name: 'Arts & Theatre',
        iconUrl: 'https://images.unsplash.com/photo-1503095392269-2d609236f67e',
      },
      {
        id: 'cat-tech',
        name: 'Technology',
        iconUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
      },
      {
        id: 'cat-edu',
        name: 'Education',
        iconUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b',
      },
      {
        id: 'cat-business',
        name: 'Business',
        iconUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
      },
      {
        id: 'cat-food',
        name: 'Food & Drink',
        iconUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836',
      },
      {
        id: 'cat-games',
        name: 'Games',
        iconUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e',
      },
      {
        id: 'cat-lifestyle',
        name: 'Lifestyle',
        iconUrl: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659',
      },
      {
        id: 'cat-other',
        name: 'Other',
        iconUrl: 'https://images.unsplash.com/photo-1457369341499-8120617f6a58',
      },
    ];

    for (const category of categoriesData) {
      await db
        .insert(categories)
        .values(category)
        .onConflictDoUpdate({
          target: categories.id,
          set: {
            name: category.name,
            iconUrl: category.iconUrl,
          },
        });
    }
    console.log(`Seeded ${categoriesData.length} categories`);

    // Create admin user
    const adminPassword = await Bun.password.hash('admin123', {
      algorithm: 'bcrypt',
    });

    await db
      .insert(users)
      .values({
        id: 'admin-user-001',
        walletAddress: '0x0000000000000000000000000000000000000001',
        email: 'admin@ticketing.com',
        passwordHash: adminPassword,
        fullName: 'System Administrator',
        displayName: 'Admin',
        role: 'ADMIN',
        phone: '+1234567890',
        isEmailVerified: true,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: 'admin@ticketing.com',
          fullName: 'System Administrator',
          role: 'ADMIN',
        },
      });

    await db
      .insert(userAnalytics)
      .values({
        userId: 'admin-user-001',
      })
      .onConflictDoNothing();

    console.log('Admin user created:');
    console.log('   Email: admin@ticketing.com');
    console.log('   Password: admin123');

    // Create test buyer
    const buyerPassword = await Bun.password.hash('buyer123', {
      algorithm: 'bcrypt',
    });

    await db
      .insert(users)
      .values({
        id: 'test-buyer-001',
        walletAddress: '0x0000000000000000000000000000000000000002',
        email: 'buyer@test.com',
        passwordHash: buyerPassword,
        fullName: 'Test Buyer',
        displayName: 'Buyer',
        role: 'BUYER',
        isEmailVerified: true,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: 'buyer@test.com',
          fullName: 'Test Buyer',
          role: 'BUYER',
        },
      });

    await db
      .insert(userAnalytics)
      .values({
        userId: 'test-buyer-001',
      })
      .onConflictDoNothing();

    console.log('Test buyer created:');
    console.log('   Email: buyer@test.com');
    console.log('   Password: buyer123');

    // Create test organizer
    const organizerPassword = await Bun.password.hash('organizer123', {
      algorithm: 'bcrypt',
    });

    await db
      .insert(users)
      .values({
        id: 'test-organizer-001',
        walletAddress: '0x0000000000000000000000000000000000000003',
        email: 'organizer@test.com',
        passwordHash: organizerPassword,
        fullName: 'Test Organizer',
        displayName: 'Organizer',
        role: 'ORGANIZER',
        isEmailVerified: true,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: 'organizer@test.com',
          fullName: 'Test Organizer',
          role: 'ORGANIZER',
        },
      });

    await db
      .insert(userAnalytics)
      .values({
        userId: 'test-organizer-001',
      })
      .onConflictDoNothing();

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

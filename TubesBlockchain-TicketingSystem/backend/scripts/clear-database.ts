import { db } from '../src/db';
import { sql } from 'drizzle-orm';

/**
 * Script to clear all data from all tables while preserving the schema
 * Useful for resetting the database without running migrations again
 */

async function clearAllData() {
  console.log('🗑️  Starting database cleanup...\n');

  try {
    // Disable foreign key checks temporarily
    await db.execute(sql`SET session_replication_role = 'replica';`);
    console.log('✅ Disabled foreign key constraints\n');

    // Truncate all tables in order (no need to worry about FK constraints now)
    const tables = [
      'verification_tokens',
      'sessions',
      'user_settings',
      'user_analytics',
      'organizer_analytics',
      'venue_entries',
      'transactions',
      'tickets',
      'tier_analytics',
      'ticket_tiers',
      'event_images',
      'event_organizations',
      'event_analytics',
      'analytics',
      'events',
      'users',
      'oracle_logs',
      'categories',
    ];

    console.log('Truncating tables:');
    for (const table of tables) {
      await db.execute(sql.raw(`TRUNCATE TABLE "${table}" RESTART IDENTITY CASCADE;`));
      console.log(`  ✓ ${table}`);
    }

    // Re-enable foreign key checks
    await db.execute(sql`SET session_replication_role = 'origin';`);
    console.log('\n✅ Re-enabled foreign key constraints');

    console.log('\n✨ Database cleanup completed successfully!');
    console.log('   All data removed, schema preserved.\n');
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    
    // Make sure to re-enable constraints even if there's an error
    try {
      await db.execute(sql`SET session_replication_role = 'origin';`);
    } catch (e) {
      console.error('Failed to re-enable constraints:', e);
    }
    
    process.exit(1);
  }

  process.exit(0);
}

// Run the cleanup
clearAllData();

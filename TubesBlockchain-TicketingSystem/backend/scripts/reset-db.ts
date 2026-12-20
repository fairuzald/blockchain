import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://REDACTED@localhost:5432/ticketing_db';

async function resetDatabase() {
  console.log('🗑️  Resetting database...\n');

  const pool = new Pool({ connectionString: DATABASE_URL });

  try {
    // Drop all tables and types
    await pool.query('DROP SCHEMA public CASCADE');
    await pool.query('CREATE SCHEMA public');
    await pool.query('GRANT ALL ON SCHEMA public TO postgres');
    await pool.query('GRANT ALL ON SCHEMA public TO public');

    console.log('✅ Database reset complete!\n');
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

resetDatabase()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

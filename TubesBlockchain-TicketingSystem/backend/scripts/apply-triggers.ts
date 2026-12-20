#!/usr/bin/env bun
/**
 * Apply analytics triggers migration
 * This script applies the analytics triggers to the database
 */

import { Pool } from 'pg';
import { readFileSync } from 'fs';
import { join } from 'path';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://REDACTED@localhost:5432/ticketing_db';

async function applyTriggers() {
  const pool = new Pool({ connectionString: DATABASE_URL });

  try {
    console.log('📊 Applying analytics triggers...\n');

    const sql = readFileSync(
      join(__dirname, '../src/db/migrations/0003_analytics_triggers.sql'),
      'utf-8'
    );

    await pool.query(sql);

    console.log('✅ Analytics triggers applied successfully!\n');

    // Verify triggers
    const result = await pool.query(`
      SELECT trigger_name, event_object_table 
      FROM information_schema.triggers 
      WHERE trigger_schema = 'public' 
      ORDER BY event_object_table, trigger_name;
    `);

    console.log('📋 Active triggers:');
    result.rows.forEach(row => {
      console.log(`  - ${row.trigger_name} on ${row.event_object_table}`);
    });

  } catch (error) {
    console.error('❌ Error applying triggers:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

applyTriggers();

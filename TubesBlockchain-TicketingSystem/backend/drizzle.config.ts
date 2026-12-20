import { defineConfig } from 'drizzle-kit';

console.log('--- DRIZZLE CONFIG DATABASE_URL:', process.env.DATABASE_URL);
export default defineConfig({
  schema: './src/db/schema/index.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://REDACTED@localhost:5432/ticketing_db',
  },
  verbose: true,
  strict: true,
});

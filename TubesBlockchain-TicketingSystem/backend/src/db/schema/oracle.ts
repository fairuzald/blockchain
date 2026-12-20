import { jsonb, pgEnum, pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const oracleRequestTypeEnum = pgEnum('oracle_request_type', [
  'TAX_RATE',
  'VENUE_VERIFICATION',
  'ARTIST_VERIFICATION',
]);

export const oracleResultEnum = pgEnum('oracle_result', ['SUCCESS', 'FAILURE']);

export const oracleLogs = pgTable('oracle_logs', {
  id: varchar('id', { length: 255 }).primaryKey(),
  requestType: oracleRequestTypeEnum('request_type').notNull(),
  parameters: jsonb('parameters').notNull(),
  region: varchar('region', { length: 255 }),
  result: oracleResultEnum('result').notNull(),
  responseData: jsonb('response_data'),
  signature: text('signature'),
  error: text('error'),
  timestamp: timestamp('timestamp').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export type OracleLog = typeof oracleLogs.$inferSelect;
export type NewOracleLog = typeof oracleLogs.$inferInsert;

import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', [
  'BUYER',
  'ORGANIZER',
  'VENUE',
  'ADMIN',
]);

export const users = pgTable('users', {
  id: varchar('id', { length: 255 }).primaryKey(),
  walletAddress: varchar('wallet_address', { length: 42 }).unique(),
  fullName: varchar('full_name', { length: 255 }),
  displayName: varchar('display_name', { length: 255 }),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  avatarUrl: text('avatar_url'),
  ensName: varchar('ens_name', { length: 255 }),
  role: userRoleEnum('role').notNull().default('BUYER'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  isEmailVerified: boolean('is_email_verified').notNull().default(false),
});

export const verificationTokenTypeEnum = pgEnum('verification_token_type', [
  'EMAIL_VERIFICATION',
  'PASSWORD_RESET',
]);

export const verificationTokens = pgTable('verification_tokens', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: varchar('user_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 255 }).notNull(),
  type: verificationTokenTypeEnum('type').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const userAnalytics = pgTable('user_analytics', {
  userId: varchar('user_id', { length: 255 })
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  totalTicketsPurchased: integer('total_tickets_purchased')
    .notNull()
    .default(0),
  totalSpent: bigint('total_spent', { mode: 'bigint' }).notNull().default(0),
  eventsAttended: integer('events_attended').notNull().default(0),
  upcomingEvents: integer('upcoming_events').notNull().default(0),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const organizerAnalytics = pgTable('organizer_analytics', {
  userId: varchar('user_id', { length: 255 })
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  totalEvents: integer('total_events').notNull().default(0),
  activeEvents: integer('active_events').notNull().default(0),
  completedEvents: integer('completed_events').notNull().default(0),
  cancelledEvents: integer('cancelled_events').notNull().default(0),
  totalTicketsSold: integer('total_tickets_sold').notNull().default(0),
  totalRevenue: bigint('total_revenue', { mode: 'bigint' })
    .notNull()
    .default(0),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const userSettings = pgTable('user_settings', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: varchar('user_id', { length: 255 })
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  privacy: jsonb('privacy')
    .notNull()
    .default({ showAddress: true, analytics: true }),
  advanced: jsonb('advanced')
    .notNull()
    .default({ gasSpeed: 'medium', txTimeout: 300 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const usersRelations = relations(users, ({ one }) => ({
  userAnalytics: one(userAnalytics, {
    fields: [users.id],
    references: [userAnalytics.userId],
  }),
  organizerAnalytics: one(organizerAnalytics, {
    fields: [users.id],
    references: [organizerAnalytics.userId],
  }),
  settings: one(userSettings, {
    fields: [users.id],
    references: [userSettings.userId],
  }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(users, {
    fields: [userSettings.userId],
    references: [users.id],
  }),
}));

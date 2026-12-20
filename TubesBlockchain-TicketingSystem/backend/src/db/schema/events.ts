import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  date,
  decimal,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from './users';

export const eventStatusEnum = pgEnum('event_status', [
  'DRAFT',
  'ACTIVE',
  'SOLD_OUT',
  'CANCELLED',
  'COMPLETED',
]);
export const ticketStatusEnum = pgEnum('ticket_status', [
  'VALID',
  'USED',
  'EXPIRED',
  'CANCELLED',
]);
export const transactionTypeEnum = pgEnum('transaction_type', [
  'PURCHASE',
  'REFUND',
  'TRANSFER_IN',
  'TRANSFER_OUT',
]);
export const transactionStatusEnum = pgEnum('transaction_status', [
  'PENDING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
]);
export const venueEntryStatusEnum = pgEnum('venue_entry_status', [
  'ADMITTED',
  'REJECTED',
]);

export const categories = pgTable('categories', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull().unique(),
  iconUrl: text('icon_url').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const events = pgTable('events', {
  id: varchar('id', { length: 255 }).primaryKey(),
  blockchainEventId: integer('blockchain_event_id').unique(),
  name: varchar('name', { length: 500 }).notNull(),
  artistName: varchar('artist_name', { length: 255 }),
  description: text('description'),
  venue: varchar('venue', { length: 500 }).notNull(),
  city: varchar('city', { length: 255 }).notNull(),
  address: text('address'),
  categoryId: varchar('category_id', { length: 255 })
    .notNull()
    .references(() => categories.id, { onDelete: 'restrict' }),
  eventStartDateTime: timestamp('event_start_date_time').notNull(),
  eventEndDateTime: timestamp('event_end_date_time').notNull(),
  taxRate: integer('tax_rate').notNull(), // Stored in basis points (750 = 7.5%)
  organizerId: varchar('organizer_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  ipfsMetadataHash: text('ipfs_metadata_hash'),
  status: eventStatusEnum('status').notNull().default('DRAFT'),
  isFeatured: boolean('is_featured').notNull().default(false),
  txHash: varchar('tx_hash', { length: 66 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const eventOrganizations = pgTable('event_organizations', {
  eventId: varchar('event_id', { length: 255 })
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  organizerId: varchar('organizer_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  venueId: varchar('venue_id', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const eventAnalytics = pgTable('event_analytics', {
  eventId: varchar('event_id', { length: 255 })
    .primaryKey()
    .references(() => events.id, { onDelete: 'cascade' }),
  ticketsSold: integer('tickets_sold').notNull().default(0),
  ticketsAvailable: integer('tickets_available').notNull().default(0),
  totalRevenue: bigint('total_revenue', { mode: 'bigint' })
    .notNull()
    .default(0),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const eventImages = pgTable('event_images', {
  id: varchar('id', { length: 255 }).primaryKey(),
  eventId: varchar('event_id', { length: 255 })
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  imageUrl: text('image_url').notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  altText: varchar('alt_text', { length: 500 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const ticketTiers = pgTable('ticket_tiers', {
  id: varchar('id', { length: 255 }).primaryKey(),
  eventId: varchar('event_id', { length: 255 })
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  tierName: varchar('tier_name', { length: 255 }).notNull(),
  description: text('description'),
  price: bigint('price', { mode: 'bigint' }).notNull(),
  maxCapacity: integer('max_capacity').notNull(),
  requiresSeat: boolean('requires_seat').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const tierAnalytics = pgTable('tier_analytics', {
  tierId: varchar('tier_id', { length: 255 })
    .primaryKey()
    .references(() => ticketTiers.id, { onDelete: 'cascade' }),
  eventId: varchar('event_id', { length: 255 })
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  ticketsSold: integer('tickets_sold').notNull().default(0),
  revenueGenerated: bigint('revenue_generated', { mode: 'bigint' })
    .notNull()
    .default(0),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const tickets = pgTable('tickets', {
  id: varchar('id', { length: 255 }).primaryKey(),
  tokenId: integer('token_id').notNull().unique(),
  eventId: varchar('event_id', { length: 255 })
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  tierId: varchar('tier_id', { length: 255 })
    .notNull()
    .references(() => ticketTiers.id, { onDelete: 'restrict' }),
  ownerId: varchar('owner_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  purchasePrice: bigint('purchase_price', { mode: 'bigint' }).notNull(),
  seatNumber: varchar('seat_number', { length: 50 }),
  seatRow: varchar('seat_row', { length: 50 }),
  qrCodeUrl: text('qr_code_url').notNull(),
  metadataUri: text('metadata_uri'),
  isUsed: boolean('is_used').notNull().default(false),
  usedAt: timestamp('used_at'),
  txHash: varchar('tx_hash', { length: 66 }).notNull(),
  status: ticketStatusEnum('status').notNull().default('VALID'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const transactions = pgTable('transactions', {
  id: varchar('id', { length: 255 }).primaryKey(),
  txHash: varchar('tx_hash', { length: 66 }).notNull().unique(),
  userId: varchar('user_id', { length: 255 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  eventId: varchar('event_id', { length: 255 }).references(() => events.id, {
    onDelete: 'set null',
  }),
  tokenId: integer('token_id'),
  type: transactionTypeEnum('type').notNull(),
  amount: bigint('amount', { mode: 'bigint' }).notNull(),
  status: transactionStatusEnum('status').notNull().default('PENDING'),
  fromAddress: varchar('from_address', { length: 42 }).notNull(),
  toAddress: varchar('to_address', { length: 42 }).notNull(),
  blockNumber: bigint('block_number', { mode: 'number' }),
  gasUsed: bigint('gas_used', { mode: 'number' }),
  gasFee: bigint('gas_fee', { mode: 'number' }),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const venueEntries = pgTable('venue_entries', {
  id: varchar('id', { length: 255 }).primaryKey(),
  tokenId: integer('token_id')
    .notNull()
    .references(() => tickets.tokenId, { onDelete: 'cascade' }),
  eventId: varchar('event_id', { length: 255 })
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  buyerAddress: varchar('buyer_address', { length: 42 }).notNull(),
  status: venueEntryStatusEnum('status').notNull(),
  reason: text('reason'),
  scannedBy: varchar('scanned_by', { length: 42 }).notNull(),
  scannedAt: timestamp('scanned_at').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const analytics = pgTable(
  'analytics',
  {
    id: varchar('id', { length: 255 }).primaryKey(),
    eventId: varchar('event_id', { length: 255 })
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    date: date('date').notNull(),
    ticketsSold: integer('tickets_sold').notNull().default(0),
    revenue: bigint('revenue', { mode: 'bigint' }).notNull().default(0),
    pageViews: integer('page_views').notNull().default(0),
    uniqueVisitors: integer('unique_visitors').notNull().default(0),
    conversionRate: decimal('conversion_rate', { precision: 5, scale: 2 })
      .notNull()
      .default('0.00'),
    hourlyDistribution: jsonb('hourly_distribution').notNull().default({}),
    tierBreakdown: jsonb('tier_breakdown').notNull().default({}),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  table => ({
    eventDateUnique: unique().on(table.eventId, table.date),
  })
);

export const eventsRelations = relations(events, ({ one, many }) => ({
  category: one(categories, {
    fields: [events.categoryId],
    references: [categories.id],
  }),
  organizer: one(users, {
    fields: [events.organizerId],
    references: [users.id],
  }),
  eventAnalytics: one(eventAnalytics, {
    fields: [events.id],
    references: [eventAnalytics.eventId],
  }),
  eventOrganizations: many(eventOrganizations),
  tiers: many(ticketTiers),
  images: many(eventImages),
  tickets: many(tickets),
  transactions: many(transactions),
  venueEntries: many(venueEntries),
  analytics: many(analytics),
}));

export const eventOrganizationsRelations = relations(
  eventOrganizations,
  ({ one }) => ({
    event: one(events, {
      fields: [eventOrganizations.eventId],
      references: [events.id],
    }),
    organizer: one(users, {
      fields: [eventOrganizations.organizerId],
      references: [users.id],
    }),
  })
);

export const ticketsRelations = relations(tickets, ({ one, many }) => ({
  event: one(events, { fields: [tickets.eventId], references: [events.id] }),
  tier: one(ticketTiers, {
    fields: [tickets.tierId],
    references: [ticketTiers.id],
  }),
  owner: one(users, { fields: [tickets.ownerId], references: [users.id] }),
  venueEntries: many(venueEntries),
}));

export const ticketTiersRelations = relations(ticketTiers, ({ one, many }) => ({
  event: one(events, {
    fields: [ticketTiers.eventId],
    references: [events.id],
  }),
  tierAnalytics: one(tierAnalytics, {
    fields: [ticketTiers.id],
    references: [tierAnalytics.tierId],
  }),
  tickets: many(tickets),
}));

export const eventImagesRelations = relations(eventImages, ({ one }) => ({
  event: one(events, {
    fields: [eventImages.eventId],
    references: [events.id],
  }),
}));

export const tierAnalyticsRelations = relations(tierAnalytics, ({ one }) => ({
  tier: one(ticketTiers, {
    fields: [tierAnalytics.tierId],
    references: [ticketTiers.id],
  }),
  event: one(events, {
    fields: [tierAnalytics.eventId],
    references: [events.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  events: many(events),
}));

export const venueEntriesRelations = relations(venueEntries, ({ one }) => ({
  ticket: one(tickets, {
    fields: [venueEntries.tokenId],
    references: [tickets.tokenId],
  }),
  event: one(events, {
    fields: [venueEntries.eventId],
    references: [events.id],
  }),
}));

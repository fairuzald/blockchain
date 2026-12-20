import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../../db';
import {
  tickets,
  users,
  venueEntries,
  tierAnalytics,
  eventAnalytics,
  userAnalytics,
} from '../../../db/schema';
import type { ListUserTicketsQuery } from '../entity/ticket.dto';

export const ticketRepository = {
  async createTicket(data: {
    id: string;
    tokenId: number;
    eventId: string;
    tierId: string;
    ownerId: string;
    purchasePrice: bigint;
    seatNumber?: string;
    seatRow?: string;
    qrCodeUrl: string;
    metadataUri: string;
    txHash: string;
  }) {
    const [ticket] = await db.insert(tickets).values(data).returning();
    if (!ticket) {
      throw new Error('Failed to create ticket');
    }
    return ticket;
  },

  async findByTokenId(tokenId: number) {
    return db.query.tickets.findFirst({
      where: eq(tickets.tokenId, tokenId),
      with: {
        event: {
          columns: {
            id: true,
            name: true,
            venue: true,
            eventStartDateTime: true,
            eventEndDateTime: true,
          },
        },
        tier: {
          columns: {
            tierName: true,
          },
        },
        owner: {
          columns: {
            id: true,
            walletAddress: true,
            displayName: true,
          },
        },
      },
    });
  },

  async findByUserId(userId: string, query: ListUserTicketsQuery) {
    const conditions = [eq(tickets.ownerId, userId)];

    if (query.status) {
      conditions.push(eq(tickets.status, query.status));
    }

    if (query.upcoming) {
      conditions.push(
        sql`${tickets.eventId} IN (SELECT id FROM events WHERE event_start_date_time > NOW())`
      );
    }

    const whereClause = and(...conditions);
    const offset = (query.page - 1) * query.limit;

    const [ticketsList, totalCount] = await Promise.all([
      db.query.tickets.findMany({
        where: whereClause,
        with: {
          event: {
            columns: {
              id: true,
              name: true,
              venue: true,
              eventStartDateTime: true,
              eventEndDateTime: true,
            },
          },
          tier: {
            columns: {
              tierName: true,
            },
          },
        },
        limit: query.limit,
        offset,
        orderBy: (tickets, { desc }) => [desc(tickets.createdAt)],
      }),
      db
        .select({ count: sql<number>`count(*)` })
        .from(tickets)
        .where(whereClause)
        .then(result => Number(result[0]?.count ?? 0)),
    ]);

    return {
      tickets: ticketsList,
      total: totalCount,
    };
  },

  async markAsUsed(tokenId: number, _scannedBy: string) {
    const now = new Date();

    const [ticket] = await db
      .update(tickets)
      .set({
        isUsed: true,
        usedAt: now,
        status: 'USED',
        updatedAt: now,
      })
      .where(eq(tickets.tokenId, tokenId))
      .returning();

    return ticket;
  },

  async createVenueEntry(data: {
    id: string;
    tokenId: number;
    eventId: string;
    buyerAddress: string;
    status: 'ADMITTED' | 'REJECTED';
    reason?: string;
    scannedBy: string;
    scannedAt: Date;
  }) {
    const [entry] = await db.insert(venueEntries).values(data).returning();
    return entry;
  },

  async findVenueEntriesByEventId(eventId: string) {
    return db.query.venueEntries.findMany({
      where: eq(venueEntries.eventId, eventId),
      orderBy: (venueEntries, { desc }) => [desc(venueEntries.scannedAt)],
      with: {
        ticket: {
          with: {
            tier: {
              columns: {
                tierName: true,
              },
            },
            owner: {
              columns: {
                displayName: true,
                walletAddress: true,
              },
            },
          },
        },
      },
    });
  },

  // NOTE: Analytics updates are handled by database triggers
  // See: backend/src/db/migrations/0000_initial_schema.sql
  // - update_analytics_on_ticket_create() trigger (AFTER INSERT on tickets)
  // - update_analytics_on_ticket_delete() trigger (AFTER DELETE on tickets)

  async findOrCreateUser(walletAddress: string) {
    console.log('[FindOrCreateUser] Looking for wallet:', walletAddress);
    console.log('[FindOrCreateUser] Lowercase:', walletAddress.toLowerCase());

    let user = await db.query.users.findFirst({
      where: eq(users.walletAddress, walletAddress.toLowerCase()),
    });

    if (!user) {
      console.log('[FindOrCreateUser] User not found, creating new user');
      const [newUser] = await db
        .insert(users)
        .values({
          id: `usr_${walletAddress.slice(2, 12)}`,
          walletAddress: walletAddress.toLowerCase(),
          email: `${walletAddress.toLowerCase()}@placeholder.com`,
          REDACTED,
          role: 'BUYER',
        })
        .returning();

      if (!newUser) {
        throw new Error('Failed to create user');
      }

      await db.insert(userAnalytics).values({
        userId: newUser.id,
        totalTicketsPurchased: 0,
        totalSpent: 0n,
        eventsAttended: 0,
        upcomingEvents: 0,
      });

      console.log('[FindOrCreateUser] Created user:', newUser.id);
      user = newUser;
    } else {
      console.log('[FindOrCreateUser] Found existing user:', user.id, user.displayName || user.email);
    }

    return user;
  },
};

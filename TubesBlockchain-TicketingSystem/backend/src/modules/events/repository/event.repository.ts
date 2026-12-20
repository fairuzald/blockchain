import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '../../../db';
import {
  eventAnalytics,
  events,
  organizerAnalytics,
  ticketTiers,
  tierAnalytics,
} from '../../../db/schema';
import type {
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from '../entity/event.dto';

export const eventRepository = {
  async createEvent(
    organizerId: string,
    data: Omit<CreateEventInput, 'tiers'>,
    eventId: string
  ) {
    const [event] = await db
      .insert(events)
      .values({
        id: eventId,
        organizerId,
        name: data.name,
        description: data.description,
        venue: data.venue,
        city: data.city,
        address: data.address,
        categoryId: data.categoryId,
        eventStartDateTime: new Date(data.eventStartDateTime),
        eventEndDateTime: new Date(data.eventEndDateTime),
        taxRate: data.taxRate,
        status: 'DRAFT',
      })
      .returning();

    if (!event) {
      throw new Error('Failed to create event');
    }

    // Initialize analytics with 0, will be updated after tiers are created
    await db.insert(eventAnalytics).values({
      eventId: event.id,
      ticketsSold: 0,
      ticketsAvailable: 0,
      totalRevenue: 0,
    });

    return event;
  },

  async createTiers(
    eventId: string,
    tiers: Array<{
      id: string;
      tierName: string;
      description?: string;
      price: string;
      maxCapacity: number;
      requiresSeat: boolean;
    }>
  ) {
    const createdTiers = await db
      .insert(ticketTiers)
      .values(
        tiers.map(tier => ({
          id: tier.id,
          eventId,
          tierName: tier.tierName,
          description: tier.description,
          price: Number(tier.price),
          maxCapacity: tier.maxCapacity,
          requiresSeat: tier.requiresSeat,
          isActive: true,
        }))
      )
      .returning();

    // Initialize tier analytics
    await Promise.all(
      createdTiers.map(tier =>
        db.insert(tierAnalytics).values({
          tierId: tier.id,
          eventId: tier.eventId,
          ticketsSold: 0,
          revenueGenerated: 0,
        })
      )
    );

    // Update event analytics with total capacity
    const totalCapacity = createdTiers.reduce((sum, tier) => sum + tier.maxCapacity, 0);
    await db
      .update(eventAnalytics)
      .set({
        ticketsAvailable: totalCapacity,
        updatedAt: new Date(),
      })
      .where(eq(eventAnalytics.eventId, eventId));

    return createdTiers;
  },

  async findById(eventId: string) {
    return db.query.events.findFirst({
      where: eq(events.id, eventId),
      with: {
        organizer: {
          columns: {
            id: true,
            displayName: true,
            walletAddress: true,
          },
        },
        tiers: true,
        images: true,
        eventAnalytics: true,
      },
    });
  },

  async findByBlockchainId(blockchainEventId: number) {
    return db.query.events.findFirst({
      where: eq(events.blockchainEventId, blockchainEventId),
    });
  },

  async updateEvent(eventId: string, data: UpdateEventInput) {
    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (data.name) updateData.name = data.name;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.venue) updateData.venue = data.venue;
    if (data.city) updateData.city = data.city;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.categoryId) updateData.categoryId = data.categoryId;
    if (data.eventStartDateTime)
      updateData.eventStartDateTime = new Date(data.eventStartDateTime);
    if (data.eventEndDateTime)
      updateData.eventEndDateTime = new Date(data.eventEndDateTime);
    if (data.taxRate) updateData.taxRate = data.taxRate;

    const [updated] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, eventId))
      .returning();

    return updated;
  },

  async confirmBlockchain(
    eventId: string,
    blockchainEventId: number,
    txHash: string,
    ipfsMetadataHash?: string
  ) {
    const [updated] = await db
      .update(events)
      .set({
        blockchainEventId,
        txHash,
        ipfsMetadataHash: ipfsMetadataHash || null,
        status: 'ACTIVE',
        updatedAt: new Date(),
      })
      .where(eq(events.id, eventId))
      .returning();

    if (updated) {
      await db
        .update(organizerAnalytics)
        .set({
          totalEvents: sql`${organizerAnalytics.totalEvents} + 1`,
          activeEvents: sql`${organizerAnalytics.activeEvents} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(organizerAnalytics.userId, updated.organizerId));
    }

    return updated;
  },

  async cancelEvent(eventId: string) {
    const [updated] = await db
      .update(events)
      .set({
        status: 'CANCELLED',
        updatedAt: new Date(),
      })
      .where(eq(events.id, eventId))
      .returning();

    if (updated) {
      await db
        .update(organizerAnalytics)
        .set({
          activeEvents: sql`${organizerAnalytics.activeEvents} - 1`,
          cancelledEvents: sql`${organizerAnalytics.cancelledEvents} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(organizerAnalytics.userId, updated.organizerId));
    }

    return updated;
  },

  async listEvents(query: ListEventsQuery) {
    const conditions = [];

    if (query.status) {
      conditions.push(eq(events.status, query.status));
    }

    if (query.city) {
      conditions.push(eq(events.city, query.city));
    }

    if (query.categoryId) {
      conditions.push(eq(events.categoryId, query.categoryId));
    }

    if (query.organizerId) {
      conditions.push(eq(events.organizerId, query.organizerId));
    }

    if (query.isFeatured !== undefined) {
      conditions.push(eq(events.isFeatured, query.isFeatured));
    }

    // Add search functionality - search across name, venue, and city
    if (query.search) {
      const searchTerm = `%${query.search.toLowerCase()}%`;
      conditions.push(
        sql`(
          LOWER(${events.name}) LIKE ${searchTerm} OR
          LOWER(${events.venue}) LIKE ${searchTerm} OR
          LOWER(${events.city}) LIKE ${searchTerm}
        )`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const offset = (query.page - 1) * query.limit;

    const [eventsList, totalCount] = await Promise.all([
      db.query.events.findMany({
        where: whereClause,
        with: {
          organizer: {
            columns: {
              id: true,
              displayName: true,
              walletAddress: true,
            },
          },
          eventAnalytics: true,
          tiers: true,
          images: true,
        },
        limit: query.limit,
        offset,
        orderBy:
          query.sortOrder === 'desc'
            ? [desc(events[query.sortBy as keyof typeof events] as never)]
            : [events[query.sortBy as keyof typeof events] as never],
      }),
      db
        .select({ count: sql<number>`count(*)` })
        .from(events)
        .where(whereClause)
        .then(result => Number(result[0]?.count ?? 0)),
    ]);

    const mappedEvents = eventsList.map((event: any) => {
      const activeTiers = event.tiers?.filter((t: any) => t.isActive) || [];
      const minPrice =
        activeTiers.length > 0
          ? Math.min(...activeTiers.map((t: any) => Number(t.price))).toString()
          : undefined;

      return {
        ...event,
        minPrice,
      };
    });

    return {
      events: mappedEvents,
      total: totalCount,
    };
  },

  async getTierAnalytics(eventId: string) {
    return db.query.ticketTiers.findMany({
      where: eq(ticketTiers.eventId, eventId),
      with: {
        tierAnalytics: true,
      },
    });
  },
};

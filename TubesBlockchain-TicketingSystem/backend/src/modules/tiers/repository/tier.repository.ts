import { eq, sql } from 'drizzle-orm';
import { db } from '../../../db';
import { eventAnalytics, ticketTiers, tierAnalytics } from '../../../db/schema';
import type { CreateTierInput, UpdateTierInput } from '../entity/tier.dto';

export const tierRepository = {
  async createTier(eventId: string, tierId: string, data: CreateTierInput) {
    const [tier] = await db
      .insert(ticketTiers)
      .values({
        id: tierId,
        eventId,
        tierName: data.tierName,
        description: data.description,
        price: Number(data.price),
        maxCapacity: data.maxCapacity,
        requiresSeat: data.requiresSeat,
      })
      .returning();

    if (!tier) {
      throw new Error('Failed to create tier');
    }

    await db.insert(tierAnalytics).values({
      tierId: tier.id,
      eventId: tier.eventId,
      ticketsSold: 0,
      revenueGenerated: 0,
    });

    await db
      .update(eventAnalytics)
      .set({
        ticketsAvailable: sql`${eventAnalytics.ticketsAvailable} + ${data.maxCapacity}`,
        updatedAt: new Date(),
      })
      .where(eq(eventAnalytics.eventId, eventId));

    return tier;
  },

  async findById(tierId: string) {
    return db.query.ticketTiers.findFirst({
      where: eq(ticketTiers.id, tierId),
      with: {
        tierAnalytics: true,
      },
    });
  },

  async findByEventId(eventId: string) {
    return db.query.ticketTiers.findMany({
      where: eq(ticketTiers.eventId, eventId),
      with: {
        tierAnalytics: true,
      },
      orderBy: (tiers, { asc }) => [asc(tiers.createdAt)],
    });
  },

  async updateTier(tierId: string, data: UpdateTierInput) {
    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (data.tierName) updateData.tierName = data.tierName;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.price) updateData.price = BigInt(data.price);
    if (data.maxCapacity) updateData.maxCapacity = data.maxCapacity;
    if (data.requiresSeat !== undefined)
      updateData.requiresSeat = data.requiresSeat;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    if (Object.keys(updateData).length === 0) return undefined;
    const [updated] = await db
      .update(ticketTiers)
      .set(updateData)
      .where(eq(ticketTiers.id, tierId))
      .returning();

    return updated;
  },

  async deleteTier(tierId: string) {
    const tier = await this.findById(tierId);
    if (!tier) return null;

    await db.delete(ticketTiers).where(eq(ticketTiers.id, tierId));

    await db
      .update(eventAnalytics)
      .set({
        ticketsAvailable: sql`${eventAnalytics.ticketsAvailable} - ${tier.maxCapacity}`,
        updatedAt: new Date(),
      })
      .where(eq(eventAnalytics.eventId, tier.eventId));

    return tier;
  },
};

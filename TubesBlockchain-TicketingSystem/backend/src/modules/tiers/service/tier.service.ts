import { nanoid } from 'nanoid';
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../../core/errors';
import { eventRepository } from '../../events/repository/event.repository';
import type {
  CreateTierResponse,
  TierListResponse,
  TierResponse,
} from '../entity/tier.dao';
import type { CreateTierInput, UpdateTierInput } from '../entity/tier.dto';
import { tierRepository } from '../repository/tier.repository';

export const tierService = {
  async createTier(
    eventId: string,
    userId: string,
    data: CreateTierInput
  ): Promise<CreateTierResponse> {
    const event = await eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to add tiers to this event'
      );
    }

    if (event.status !== 'DRAFT') {
      throw new ValidationError(
        'status',
        'Tiers can only be added to draft events'
      );
    }

    const tierId = `tier_${nanoid()}`;
    const tier = await tierRepository.createTier(eventId, tierId, data);

    if (!tier) {
      throw new Error('Failed to create tier');
    }

    return {
      tierId: tier.id,
      tierName: tier.tierName,
      eventId: tier.eventId,
    };
  },

  async getTiersByEventId(eventId: string): Promise<TierListResponse> {
    const event = await eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    const tiers = await tierRepository.findByEventId(eventId);

    return {
      tiers: tiers.map(tier => ({
        id: tier.id,
        eventId: tier.eventId,
        tierName: tier.tierName,
        description: tier.description,
        price: tier.price.toString(),
        maxCapacity: tier.maxCapacity,
        sold: tier.tierAnalytics?.ticketsSold ?? 0,
        available: tier.maxCapacity - (tier.tierAnalytics?.ticketsSold ?? 0),
        requiresSeat: tier.requiresSeat,
        isActive: tier.isActive,
        createdAt: tier.createdAt.toISOString(),
        updatedAt: tier.updatedAt.toISOString(),
      })),
    };
  },

  async updateTier(
    tierId: string,
    userId: string,
    data: UpdateTierInput
  ): Promise<TierResponse> {
    const tier = await tierRepository.findById(tierId);

    if (!tier) {
      throw new NotFoundError('Tier');
    }

    const event = await eventRepository.findById(tier.eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to update this tier'
      );
    }

    if (event.status !== 'DRAFT') {
      throw new ValidationError(
        'status',
        'Tiers can only be updated for draft events'
      );
    }

    const updated = await tierRepository.updateTier(tierId, data);

    return {
      id: updated!.id,
      eventId: updated!.eventId,
      tierName: updated!.tierName,
      description: updated!.description,
      price: updated!.price.toString(),
      maxCapacity: updated!.maxCapacity,
      sold: tier.tierAnalytics?.ticketsSold ?? 0,
      available: updated!.maxCapacity - (tier.tierAnalytics?.ticketsSold ?? 0),
      requiresSeat: updated!.requiresSeat,
      isActive: updated!.isActive,
      createdAt: updated!.createdAt.toISOString(),
      updatedAt: updated!.updatedAt.toISOString(),
    };
  },

  async deleteTier(tierId: string, userId: string): Promise<void> {
    const tier = await tierRepository.findById(tierId);

    if (!tier) {
      throw new NotFoundError('Tier');
    }

    const event = await eventRepository.findById(tier.eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to delete this tier'
      );
    }

    if (event.status !== 'DRAFT') {
      throw new ValidationError(
        'status',
        'Tiers can only be deleted from draft events'
      );
    }

    const ticketsSold = tier.tierAnalytics?.ticketsSold ?? 0;
    if (ticketsSold > 0) {
      throw new ValidationError(
        'ticketsSold',
        'Cannot delete a tier with sold tickets'
      );
    }

    await tierRepository.deleteTier(tierId);
  },
};

import { nanoid } from 'nanoid';
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../../core/errors';
import { verifyTransaction } from '../../../services/blockchain';
import { uploadJSONToIPFS } from '../../../services/ipfs';
import { oracleService } from '../../oracle/service/oracle.service';
import { safeStringify } from '../../../utils/json.util';
import type {
  ConfirmBlockchainEventResponse,
  CreateEventResponse,
  EventListResponse,
  EventResponse,
  PrepareBlockchainResponse,
  SmartContractTierInput,
  TierResponse,
} from '../entity/event.dao';
import type {
  ConfirmBlockchainEventInput,
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from '../entity/event.dto';
import { eventRepository } from '../repository/event.repository';

export const eventService = {
  async createEvent(
    userId: string,
    data: CreateEventInput
  ): Promise<CreateEventResponse> {
    const eventId = `evt_${nanoid()}`;

    const event = await eventRepository.createEvent(userId, data, eventId);

    const tierIds = data.tiers.map(() => `tier_${nanoid()}`);
    const tiers = await eventRepository.createTiers(
      event.id,
      data.tiers.map((tier, index) => ({
        id: tierIds[index]!,
        ...tier,
      }))
    );

    return {
      eventId: event.id,
      status: event.status,
      tiers: tiers.map(tier => ({
        tierId: tier.id,
        tierName: tier.tierName,
      })),
    };
  },

  async getEventById(eventId: string): Promise<EventResponse> {
    const event = await eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    const tiersWithAnalytics = await eventRepository.getTierAnalytics(eventId);

    const tiers: TierResponse[] = tiersWithAnalytics.map(tier => ({
      id: tier.id,
      tierName: tier.tierName,
      description: tier.description,
      price: tier.price.toString(),
      maxCapacity: tier.maxCapacity,
      sold: tier.tierAnalytics?.ticketsSold ?? 0,
      available: tier.maxCapacity - (tier.tierAnalytics?.ticketsSold ?? 0),
      requiresSeat: tier.requiresSeat,
      isActive: tier.isActive,
    }));

    return {
      id: event.id,
      blockchainEventId: event.blockchainEventId,
      name: event.name,
      description: event.description,
      venue: event.venue,
      city: event.city,
      address: event.address,
      categoryId: event.categoryId,
      eventStartDateTime: event.eventStartDateTime.toISOString(),
      eventEndDateTime: event.eventEndDateTime.toISOString(),
      taxRate: event.taxRate,
      status: event.status,
      isFeatured: event.isFeatured,
      ipfsMetadataHash: event.ipfsMetadataHash,
      txHash: event.txHash,
      organizer: {
        id: event.organizer.id,
        displayName: event.organizer.displayName,
        walletAddress: event.organizer.walletAddress,
      },
      tiers,
      images: event.images?.map(img => ({
        url: img.imageUrl,
        displayOrder: img.displayOrder,
        altText: img.altText,
      })),
      analytics: event.eventAnalytics
        ? {
            ticketsSold: event.eventAnalytics.ticketsSold,
            ticketsAvailable: event.eventAnalytics.ticketsAvailable,
            totalRevenue: event.eventAnalytics.totalRevenue.toString(),
          }
        : undefined,
      createdAt: event.createdAt.toISOString(),
      updatedAt: event.updatedAt.toISOString(),
    };
  },

  async listEvents(query: ListEventsQuery): Promise<EventListResponse> {
    const { events, total } = await eventRepository.listEvents(query);

    return {
      events: events.map(event => ({
        id: event.id,
        blockchainEventId: event.blockchainEventId,
        name: event.name,
        description: event.description,
        venue: event.venue,
        city: event.city,
        categoryId: event.categoryId,
        eventStartDateTime: event.eventStartDateTime.toISOString(),
        eventEndDateTime: event.eventEndDateTime.toISOString(),
        status: event.status,
        isFeatured: event.isFeatured,
        organizer: {
          id: event.organizer.id,
          displayName: event.organizer.displayName,
          walletAddress: event.organizer.walletAddress,
        },
        minPrice: (event as any).minPrice,
        images: event.images?.map((img: any) => ({
          url: img.imageUrl,
          displayOrder: img.displayOrder,
          altText: img.altText,
        })),
        ticketsSold: event.eventAnalytics?.ticketsSold ?? 0,
        ticketsAvailable: event.eventAnalytics?.ticketsAvailable ?? 0,
        createdAt: event.createdAt.toISOString(),
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  async updateEvent(
    eventId: string,
    userId: string,
    data: UpdateEventInput
  ): Promise<EventResponse> {
    const event = await eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to update this event'
      );
    }

    if (event.status !== 'DRAFT') {
      throw new ValidationError('status', 'Only draft events can be updated');
    }

    await eventRepository.updateEvent(eventId, data);

    return this.getEventById(eventId);
  },

  async confirmBlockchain(
    eventId: string,
    userId: string,
    data: ConfirmBlockchainEventInput
  ): Promise<ConfirmBlockchainEventResponse> {
    const event = await eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to confirm this event'
      );
    }

    if (event.status !== 'DRAFT') {
      throw new ValidationError('status', 'Only draft events can be confirmed');
    }

    const existingEvent = await eventRepository.findByBlockchainId(
      data.blockchainEventId
    );
    if (existingEvent) {
      throw new ValidationError(
        'blockchainEventId',
        'Blockchain event ID already exists'
      );
    }

    await verifyTransaction(data.txHash);

    const updated = await eventRepository.confirmBlockchain(
      eventId,
      data.blockchainEventId,
      data.txHash,
      data.ipfsMetadataHash
    );

    return {
      success: true,
      eventId: updated!.id,
      blockchainEventId: updated!.blockchainEventId!,
      status: updated!.status,
    };
  },

  async cancelEvent(eventId: string, userId: string): Promise<EventResponse> {
    const event = await eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to cancel this event'
      );
    }

    if (event.status === 'CANCELLED') {
      throw new ValidationError('status', 'Event is already cancelled');
    }

    if (event.status === 'COMPLETED') {
      throw new ValidationError('status', 'Cannot cancel a completed event');
    }

    const now = new Date();
    if (event.eventStartDateTime <= now) {
      throw new ValidationError(
        'eventStartDateTime',
        'Cannot cancel an event that has already started'
      );
    }

    await eventRepository.cancelEvent(eventId);

    return this.getEventById(eventId);
  },

  async prepareForBlockchain(
    eventId: string,
    userId: string
  ): Promise<PrepareBlockchainResponse> {
    const event = await eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenError(
        'You do not have permission to prepare this event'
      );
    }

    if (event.status !== 'DRAFT') {
      throw new ValidationError(
        'status',
        'Only draft events can be prepared for blockchain'
      );
    }

    if (!event.organizer.walletAddress) {
      throw new ValidationError(
        'organizer',
        'Organizer must have a wallet address to prepare for blockchain'
      );
    }

    const tiers = await eventRepository.getTierAnalytics(eventId);

    if (!tiers || tiers.length === 0) {
      throw new ValidationError('tiers', 'Event must have at least one tier');
    }

    const regionMap: Record<string, string> = {
      Jakarta: 'DKI_Jakarta',
      Bandung: 'Jawa_Barat',
      Semarang: 'Jawa_Tengah',
      Surabaya: 'Jawa_Timur',
      Denpasar: 'Bali',
      Medan: 'Sumatera_Utara',
    };
    const region = regionMap[event.city] || 'DKI_Jakarta';

    const [venueVerification, artistVerification, taxData] = await Promise.all([
      oracleService.verifyVenue({
        venueName: event.venue,
        location: event.city,
      }),
      event.artistName
        ? oracleService.verifyArtist({ artistName: event.artistName })
        : Promise.resolve(null),
      oracleService.getTaxRate(region),
    ]);

    const venueMetadata = {
      name: event.venue,
      city: event.city,
      address: event.address,
      verified: venueVerification.verified,
      source: venueVerification.source,
      capacity: venueVerification.capacity,
    };

    const artistMetadata = artistVerification
      ? {
          name: event.artistName!,
          verified: artistVerification.verified,
          matchScore: 100,
          genres: artistVerification.genres || [],
          popularity: artistVerification.popularity,
          source: artistVerification.source,
        }
      : null;

    const eventMetadata = {
      name: event.name,
      artist: artistMetadata,
      description: event.description,
      venue: venueMetadata,
      eventStartDateTime: event.eventStartDateTime.toISOString(),
      eventEndDateTime: event.eventEndDateTime.toISOString(),
      category: event.categoryId,
      organizer: event.organizer.walletAddress!,
    };

    const { ipfsHash: venueHash } = await uploadJSONToIPFS(
      eventMetadata,
      `event-${eventId}-metadata`
    );

    const smartContractTiers: SmartContractTierInput[] = tiers.map(tier => ({
      name: tier.tierName,
      tierType: tier.requiresSeat ? 'SEATED' : 'STANDING',
      price: tier.price.toString(),
      capacity: tier.maxCapacity,
      // seats field omitted - optional and handled by contract
    }));

    // Log with BigInt safely serialized
    console.log('[Prepare] Tiers from DB:', safeStringify(tiers, 2));
    console.log('[Prepare] Smart Contract Tiers:', safeStringify(smartContractTiers, 2));

    const eventStartTimestamp = Math.floor(
      event.eventStartDateTime.getTime() / 1000
    );
    const eventEndTimestamp = Math.floor(
      event.eventEndDateTime.getTime() / 1000
    );

    // Tax rate is already in basis points from oracle service (7.5% -> 750)
    return {
      eventId: event.id,
      metadata: eventMetadata,
      venueHash,
      eventStartTimestamp,
      eventEndTimestamp,
      tiers: smartContractTiers,
      oracleData: {
        taxRate: taxData.taxRate, // Already in basis points
        region: taxData.region,
        timestamp: taxData.timestamp,
        signature: taxData.signature,
      },
    };
  },
};

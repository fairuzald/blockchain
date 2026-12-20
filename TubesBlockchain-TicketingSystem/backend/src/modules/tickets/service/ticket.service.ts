import { nanoid } from 'nanoid';
import { NotFoundError, ValidationError } from '../../../core/errors';
import {
  verifyTransaction,
  getBuyerFromTransaction,
  getTicketFromBlockchain,
  verifyTicketOwnership,
  getTicketsFromTransaction,
  updateTicketMetadataHash,
} from '../../../services/blockchain';
import { generateQRCodeForTicket } from '../../../services/qrcode';
import { uploadJSONToIPFS, uploadFileToIPFS } from '../../../services/ipfs';
import { generateTicketImageBuffer } from '../../../services/ticket-image';
import { extractSeatRow, extractSeatNumber } from '../../../utils/seat.util';
import { ticketRepository } from '../repository/ticket.repository';
import { eventRepository } from '../../events/repository/event.repository';
import { tierRepository } from '../../tiers/repository/tier.repository';
import type {
  ConfirmPurchaseInput,
  VerifyTicketInput,
  MarkUsedInput,
  ListUserTicketsQuery,
} from '../entity/ticket.dto';
import type {
  ConfirmPurchaseResponse,
  TicketDetailsResponse,
  VerifyTicketResponse,
  MarkUsedResponse,
  TicketListResponse,
} from '../entity/ticket.dao';

export const ticketService = {
  async confirmPurchase(
    data: ConfirmPurchaseInput
  ): Promise<ConfirmPurchaseResponse> {
    await verifyTransaction(data.txHash);

    const event = await eventRepository.findById(data.eventId);
    if (!event) {
      throw new NotFoundError('Event');
    }

    const tier = await tierRepository.findById(data.tierId);
    if (!tier) {
      throw new NotFoundError('Tier');
    }

    const buyerAddress = await getBuyerFromTransaction(data.txHash);
    const buyer = await ticketRepository.findOrCreateUser(buyerAddress);

    if (!buyer) {
      throw new Error('Failed to create or find buyer');
    }

    const mintedTickets = await getTicketsFromTransaction(data.txHash);

    const ticketItems = [];

    for (const mintedTicket of mintedTickets) {
      const ticketId = `tkt_${nanoid()}`;

      // Generate QR code for ticket verification
      const qrCodeResult = await generateQRCodeForTicket(mintedTicket.tokenId);

      // Generate ticket image with event name and seat info
      const ticketImageBuffer = await generateTicketImageBuffer({
        eventName: event.name,
        tierName: tier.tierName,
        seat: mintedTicket.seat || undefined,
        tokenId: mintedTicket.tokenId,
      });

      // Upload ticket image to IPFS
      const { url: ticketImageUrl } = await uploadFileToIPFS(
        ticketImageBuffer,
        `ticket-${mintedTicket.tokenId}.svg`
      );

      const metadata = {
        name: `${event.name} - ${tier.tierName}`,
        description: `Ticket for ${event.name} at ${event.venue}${mintedTicket.seat ? ` | Seat: ${mintedTicket.seat}` : ''}`,
        image: ticketImageUrl, // Use ticket image as main image
        external_url: qrCodeResult.ipfsUrl, // QR code for verification
        attributes: [
          {
            trait_type: 'Event',
            value: event.name,
          },
          {
            trait_type: 'Venue',
            value: event.venue,
          },
          {
            trait_type: 'Tier',
            value: tier.tierName,
          },
          {
            trait_type: 'Date',
            value: event.eventStartDateTime.toISOString(),
          },
          {
            trait_type: 'Token ID',
            value: mintedTicket.tokenId.toString(),
          },
          ...(mintedTicket.seat
            ? [
                {
                  trait_type: 'Seat',
                  value: mintedTicket.seat,
                },
              ]
            : []),
        ],
      };

      const { url: metadataUri } = await uploadJSONToIPFS(
        metadata,
        `ticket-${mintedTicket.tokenId}.json`
      );

      // Calculate total purchase price including tax
      // taxRate is in basis points (e.g., 1000 = 10%)
      const taxAmount = (BigInt(tier.price) * BigInt(event.taxRate)) / 10000n;
      const totalPrice = BigInt(tier.price) + taxAmount;

      const ticket = await ticketRepository.createTicket({
        id: ticketId,
        tokenId: mintedTicket.tokenId,
        eventId: data.eventId,
        tierId: data.tierId,
        ownerId: buyer.id,
        purchasePrice: totalPrice,
        seatNumber: mintedTicket.seat ? extractSeatNumber(mintedTicket.seat) : undefined,
        seatRow: mintedTicket.seat ? extractSeatRow(mintedTicket.seat) : undefined,
        qrCodeUrl: qrCodeResult.ipfsUrl,
        metadataUri,
        txHash: data.txHash,
      });

      // Update metadata hash on smart contract so wallets can display the NFT
      try {
        await updateTicketMetadataHash(mintedTicket.tokenId, metadataUri);
        console.log(`[ConfirmPurchase] Updated metadata hash for token ${mintedTicket.tokenId}`);
      } catch (error) {
        console.error(`[ConfirmPurchase] Failed to update metadata hash for token ${mintedTicket.tokenId}:`, error);
        // Don't fail the entire purchase if metadata update fails
        // The ticket is still valid, just won't show image in wallet immediately
      }

      ticketItems.push({
        id: ticket.id,
        tokenId: ticket.tokenId,
        qrCodeUrl: ticket.qrCodeUrl,
        metadataUri: ticket.metadataUri,
      });
    }

    // Analytics are automatically updated by database trigger
    // See: backend/src/db/migrations/0000_initial_schema.sql
    // Trigger: update_analytics_on_ticket_create() fires AFTER INSERT on tickets

    return {
      success: true,
      tickets: ticketItems,
    };
  },

  async getTicketByTokenId(tokenId: number): Promise<TicketDetailsResponse> {
    const ticket = await ticketRepository.findByTokenId(tokenId);

    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    return {
      id: ticket.id,
      tokenId: ticket.tokenId,
      event: {
        id: ticket.event.id,
        name: ticket.event.name,
        venue: ticket.event.venue,
        eventStartDateTime: ticket.event.eventStartDateTime.toISOString(),
        eventEndDateTime: ticket.event.eventEndDateTime.toISOString(),
      },
      tier: {
        tierName: ticket.tier.tierName,
      },
      owner: {
        id: ticket.owner.id,
        walletAddress: ticket.owner.walletAddress ?? '',
        displayName: ticket.owner.displayName ?? null,
      },
      purchasePrice: ticket.purchasePrice.toString(),
      seat: ticket.seatNumber,
      seatRow: ticket.seatRow,
      qrCodeUrl: ticket.qrCodeUrl,
      metadataUri: ticket.metadataUri,
      status: ticket.status,
      isUsed: ticket.isUsed,
      usedAt: ticket.usedAt?.toISOString() ?? null,
      createdAt: ticket.createdAt.toISOString(),
    };
  },

  async getUserTickets(
    userId: string,
    query: ListUserTicketsQuery
  ): Promise<TicketListResponse> {
    const { tickets, total } = await ticketRepository.findByUserId(userId, query);

    return {
      tickets: tickets.map(ticket => ({
        tokenId: ticket.tokenId,
        event: {
          id: ticket.event.id,
          name: ticket.event.name,
          venue: ticket.event.venue,
          eventStartDateTime: ticket.event.eventStartDateTime.toISOString(),
          eventEndDateTime: ticket.event.eventEndDateTime.toISOString(),
        },
        tier: {
          tierName: ticket.tier.tierName,
        },
        seat: ticket.seatNumber,
        qrCodeUrl: ticket.qrCodeUrl,
        status: ticket.status,
        isUsed: ticket.isUsed,
        createdAt: ticket.createdAt.toISOString(),
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  async verifyTicket(
    tokenId: number,
    data: VerifyTicketInput
  ): Promise<VerifyTicketResponse> {
    try {
      const blockchainTicket = await getTicketFromBlockchain(tokenId);

      if (blockchainTicket.details.eventId.toString() !== data.eventId) {
        return {
          valid: false,
          message: 'Ticket does not belong to this event',
          reason: 'EVENT_MISMATCH',
        };
      }

      const isOwner = await verifyTicketOwnership(tokenId, data.walletAddress);

      if (!isOwner) {
        return {
          valid: false,
          message: 'Wallet does not own this ticket',
          reason: 'OWNERSHIP_MISMATCH',
        };
      }

      if (blockchainTicket.details.isUsed) {
        return {
          valid: false,
          message: 'Ticket has already been used',
          reason: 'ALREADY_USED',
        };
      }

      const ticket = await ticketRepository.findByTokenId(tokenId);
      const event = await eventRepository.findById(data.eventId);

      if (event && event.eventEndDateTime < new Date()) {
        return {
          valid: false,
          message: 'Event has already ended',
          reason: 'EVENT_ENDED',
        };
      }

      return {
        valid: true,
        tokenId,
        owner: blockchainTicket.owner,
        seat: blockchainTicket.details.seat,
        tier: ticket?.tier.tierName ?? 'Unknown',
        isUsed: blockchainTicket.details.isUsed,
        ownershipVerified: true,
        message: 'Ticket is valid',
      };
    } catch (error) {
      return {
        valid: false,
        message: 'Failed to verify ticket on blockchain',
        reason: 'BLOCKCHAIN_ERROR',
      };
    }
  },

  async markAsUsed(
    tokenId: number,
    data: MarkUsedInput
  ): Promise<MarkUsedResponse> {
    await verifyTransaction(data.txHash);

    const ticket = await ticketRepository.findByTokenId(tokenId);

    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    if (ticket.isUsed) {
      throw new ValidationError('isUsed', 'Ticket has already been used');
    }

    const updatedTicket = await ticketRepository.markAsUsed(tokenId, data.scannedBy);

    if (!updatedTicket) {
      throw new Error('Failed to mark ticket as used');
    }

    if (!ticket.owner.walletAddress) {
      throw new Error('Ticket owner does not have a wallet address');
    }

    await ticketRepository.createVenueEntry({
      id: `entry_${nanoid()}`,
      tokenId,
      eventId: data.eventId,
      buyerAddress: ticket.owner.walletAddress,
      status: 'ADMITTED',
      scannedBy: data.scannedBy,
      scannedAt: new Date(),
    });

    return {
      success: true,
      tokenId: updatedTicket.tokenId,
      usedAt: updatedTicket.usedAt!.toISOString(),
    };
  },

  async getVenueEntriesByEventId(eventId: string) {
    const entries = await ticketRepository.findVenueEntriesByEventId(eventId);

    return entries.map(entry => ({
      id: entry.id,
      tokenId: entry.tokenId,
      eventId: entry.eventId,
      buyerAddress: entry.buyerAddress,
      status: entry.status,
      reason: entry.reason,
      scannedBy: entry.scannedBy,
      scannedAt: entry.scannedAt.toISOString(),
      ticket: entry.ticket ? {
        tier: entry.ticket.tier?.tierName || 'Unknown',
        seatNumber: entry.ticket.seatNumber,
        seatRow: entry.ticket.seatRow,
        owner: {
          displayName: entry.ticket.owner?.displayName || null,
          walletAddress: entry.ticket.owner?.walletAddress || entry.buyerAddress,
        },
      } : null,
    }));
  },
};

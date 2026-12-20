import { eq } from 'drizzle-orm';
import { db } from '../db';
import { events, tickets } from '../db/schema';
import { MILLIS_PER_SECOND } from '../lib/constants';
import {
  getEventManagementContract,
  getEventTicketContract,
} from './blockchain';

let isListening = false;

export async function startBlockchainListener(): Promise<void> {
  if (isListening) {
    console.log('⚠️  Blockchain listener is already running');
    return;
  }

  console.log('🔗 Starting blockchain event listener...');

  const eventManagement = getEventManagementContract();
  const eventTicket = getEventTicketContract();

  eventManagement.on(
    'EventCreated',
    async (
      eventId: bigint,
      organizer: string,
      _totalCapacity: bigint,
      _tierCount: bigint,
      event: unknown
    ) => {
      console.log(`📢 EventCreated: eventId=${eventId}`);

      try {
        const draftEvent = await db.query.events.findFirst({
          where: (eventsTable, { eq, and }) =>
            and(
              eq(eventsTable.organizerId, organizer.toLowerCase()),
              eq(eventsTable.status, 'DRAFT')
            ),
          orderBy: (eventsTable, { desc }) => [desc(eventsTable.createdAt)],
        });

        if (draftEvent) {
          const eventLog = event as { log: { transactionHash: string } };
          await db
            .update(events)
            .set({
              blockchainEventId: Number(eventId),
              txHash: eventLog.log.transactionHash,
              status: 'ACTIVE',
              updatedAt: new Date(),
            })
            .where(eq(events.id, draftEvent.id));

          console.log(
            `✅ Event ${draftEvent.id} synced with blockchain ID ${eventId}`
          );
        } else {
          console.log(
            `⚠️  No draft event found for organizer ${organizer}. Skipping sync.`
          );
        }
      } catch (error) {
        console.error('❌ Error syncing EventCreated:', error);
      }
    }
  );

  eventManagement.on(
    'EventCancelled',
    async (eventId: bigint, _timestamp: bigint, _event: unknown) => {
      console.log(`🚫 EventCancelled: eventId=${eventId}`);

      try {
        await db
          .update(events)
          .set({
            status: 'CANCELLED',
            updatedAt: new Date(),
          })
          .where(eq(events.blockchainEventId, Number(eventId)));

        console.log(`✅ Event ${eventId} marked as CANCELLED`);
      } catch (error) {
        console.error('❌ Error syncing EventCancelled:', error);
      }
    }
  );

  eventTicket.on(
    'TicketMinted',
    async (
      tokenId: bigint,
      _eventId: bigint,
      _tierId: bigint,
      _seat: string,
      buyer: string,
      _price: bigint,
      _event: unknown
    ) => {
      console.log(`🎫 TicketMinted: tokenId=${tokenId}, buyer=${buyer}`);

      try {
        const existingTicket = await db.query.tickets.findFirst({
          where: (ticketsTable, { eq }) =>
            eq(ticketsTable.tokenId, Number(tokenId)),
        });

        if (!existingTicket) {
          console.log(
            `⚠️  Ticket ${tokenId} not found in database. It should have been created via POST /api/tickets/confirm-purchase`
          );
        } else {
          console.log(`✅ Ticket ${tokenId} already exists in database`);
        }
      } catch (error) {
        console.error('❌ Error syncing TicketMinted:', error);
      }
    }
  );

  eventTicket.on(
    'TicketVerified',
    async (
      tokenId: bigint,
      _eventId: bigint,
      _venue: string,
      timestamp: bigint,
      _event: unknown
    ) => {
      console.log(`✓ TicketVerified: tokenId=${tokenId}`);

      try {
        await db
          .update(tickets)
          .set({
            isUsed: true,
            usedAt: new Date(Number(timestamp) * MILLIS_PER_SECOND),
            status: 'USED',
            updatedAt: new Date(),
          })
          .where(eq(tickets.tokenId, Number(tokenId)));

        console.log(`✅ Ticket ${tokenId} marked as used`);
      } catch (error) {
        console.error('❌ Error syncing TicketVerified:', error);
      }
    }
  );

  // Listen for TicketResold event - emitted when a ticket is resold/transferred
  eventTicket.on(
    'TicketResold',
    async (
      tokenId: bigint,
      seller: string,
      buyer: string,
      _price: bigint,
      _event: unknown
    ) => {
      console.log(
        `↔️  TicketResold: tokenId=${tokenId}, from=${seller}, to=${buyer}`
      );

      try {
        const newOwner = await db.query.users.findFirst({
          where: (usersTable, { eq }) =>
            eq(usersTable.walletAddress, buyer.toLowerCase()),
        });

        if (newOwner) {
          await db
            .update(tickets)
            .set({
              ownerId: newOwner.id,
              updatedAt: new Date(),
            })
            .where(eq(tickets.tokenId, Number(tokenId)));

          console.log(`✅ Ticket ${tokenId} ownership transferred to ${buyer}`);
        } else {
          console.log(
            `⚠️  New owner ${buyer} not found in database. Ticket ownership not updated.`
          );
        }
      } catch (error) {
        console.error('❌ Error syncing TicketResold:', error);
      }
    }
  );

  isListening = true;
  console.log('✅ Blockchain listener started successfully');
}

export function stopBlockchainListener(): void {
  if (!isListening) {
    console.log('⚠️  Blockchain listener is not running');
    return;
  }

  const eventManagement = getEventManagementContract();
  const eventTicket = getEventTicketContract();

  eventManagement.removeAllListeners();
  eventTicket.removeAllListeners();

  isListening = false;
  console.log('🛑 Blockchain listener stopped');
}

export function isListenerRunning(): boolean {
  return isListening;
}

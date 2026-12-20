import type { Metadata } from 'next';

// Mock data - In production, this would come from an API
const MOCK_TICKETS = [
  {
    id: 'ticket-1',
    tokenId: 1234,
    eventName: 'Taylor Swift: The Eras Tour',
    venue: 'Royal Albert Hall, London',
  },
  {
    id: 'ticket-2',
    tokenId: 1235,
    eventName: 'Taylor Swift: The Eras Tour',
    venue: 'Royal Albert Hall, London',
  },
];

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  // In production, fetch ticket data from API using resolvedParams.id
  const ticket = MOCK_TICKETS[0]; // Mock: just use first ticket

  if (!ticket) {
    return {
      title: 'Ticket Details',
      description: 'View your ticket information.',
    };
  }

  return {
    title: `Ticket #${ticket.tokenId} - ${ticket.eventName}`,
    description: `View your NFT ticket for ${ticket.eventName} at ${ticket.venue}. Access QR code, transfer options, and blockchain verification details.`,
    openGraph: {
      title: `Ticket #${ticket.tokenId} | ${ticket.eventName}`,
      description: `Your NFT ticket for ${ticket.eventName}`,
      type: 'website',
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function TicketDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

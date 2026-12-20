import type { Metadata } from 'next';
import { getApiTicketsByTokenId } from '@/sdk/output/sdk.gen';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const tokenId = parseInt(resolvedParams.id, 10);

  try {
    // Fetch ticket data from backend API
    const response = await getApiTicketsByTokenId({
      path: { tokenId: tokenId.toString() },
    });

    const ticketData = response.data;

    if (!ticketData || !ticketData.success || !ticketData.data) {
      return {
        title: 'Ticket Details',
        description: 'View your ticket information.',
      };
    }

    const ticket = ticketData.data;

    return {
      title: `Ticket #${ticket.tokenId} - ${ticket.event.name}`,
      description: `View your NFT ticket for ${ticket.event.name} at ${ticket.event.venue}. Access QR code, transfer options, and blockchain verification details.`,
      openGraph: {
        title: `Ticket #${ticket.tokenId} | ${ticket.event.name}`,
        description: `Your NFT ticket for ${ticket.event.name}`,
        type: 'website',
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  } catch (error) {
    console.error('Error fetching ticket for metadata:', error);
    return {
      title: 'Ticket Details',
      description: 'View your ticket information.',
    };
  }
}

export default function TicketDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

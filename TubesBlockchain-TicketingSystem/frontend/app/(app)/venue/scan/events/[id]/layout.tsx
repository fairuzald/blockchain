import type { Metadata } from 'next';
import { getApiEventsByEventId, getApiEvents } from '@/sdk/output/sdk.gen';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const response = await getApiEvents();
    const events = response.data?.data || [];
    return events.map((event) => ({
      id: event.id,
    }));
  } catch (error) {
    console.error('Error fetching events for static params:', error);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;

  try {
    const response = await getApiEventsByEventId({
      path: { eventId: resolvedParams.id },
    });

    const event = response.data?.data;

    if (!event) {
      return {
        title: 'Ticket Scanner',
        description: 'Scan tickets for event entry.',
      };
    }

    return {
      title: `Scan Tickets - ${event.name}`,
      description: `Scan and verify tickets for ${event.name}. Real-time blockchain verification for secure event entry.`,
      openGraph: {
        title: `Ticket Scanner | ${event.name}`,
        description: `Scan tickets for ${event.name}`,
        type: 'website',
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  } catch (error) {
    console.error('Error fetching event metadata:', error);
    return {
      title: 'Ticket Scanner',
      description: 'Scan tickets for event entry.',
    };
  }
}

export default function VenueEventScanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

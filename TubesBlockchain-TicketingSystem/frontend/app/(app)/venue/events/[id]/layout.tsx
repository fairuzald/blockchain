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
        title: 'Event',
        description: 'Venue event management.',
      };
    }

    return {
      title: event.name,
      description: `Manage ${event.name} at your venue. Scan tickets, track check-ins, and monitor crowd flow.`,
      openGraph: {
        title: `${event.name} | Venue Manager`,
        description: `Manage ${event.name} at your venue`,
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
      title: 'Event',
      description: 'Venue event management.',
    };
  }
}

export default function VenueEventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

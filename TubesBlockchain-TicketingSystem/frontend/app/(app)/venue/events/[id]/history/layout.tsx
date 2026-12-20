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
        title: 'Entry History',
        description: 'View entry history for this event.',
      };
    }

    return {
      title: `Entry History - ${event.name}`,
      description: `View check-in history for ${event.name}. Track all scanned tickets and entry logs in real-time.`,
      openGraph: {
        title: `Entry History | ${event.name}`,
        description: `Entry history for ${event.name}`,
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
      title: 'Entry History',
      description: 'View entry history for this event.',
    };
  }
}

export default function VenueEventHistoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

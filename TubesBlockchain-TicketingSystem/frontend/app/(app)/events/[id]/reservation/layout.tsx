import { getApiEventsByEventId, getApiEvents } from '@/sdk/output/sdk.gen';
import type { Metadata } from 'next';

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
        title: 'Select Seats',
        description: 'Select your seats for this event.',
      };
    }

    return {
      title: `Select Seats - ${event.name}`,
      description: `Choose your seats for ${event.name}. Reserve your spot for this event taking place at ${event.venue}, ${event.city}.`,
      openGraph: {
        title: `Select Seats | ${event.name}`,
        description: `Choose your seats for ${event.name}`,
        type: 'website',
      },
      robots: {
        index: false,
        follow: true,
      },
    };
  } catch (error) {
    console.error('Error fetching event metadata:', error);
    return {
      title: 'Select Seats',
      description: 'Select your seats for this event.',
    };
  }
}

export default function ReservationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

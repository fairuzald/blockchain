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
        title: 'Event Analytics',
        description: 'View event analytics and performance data.',
      };
    }

    return {
      title: `Analytics - ${event.name}`,
      description: `View analytics for ${event.name}. Track ticket sales, revenue, attendance, and audience demographics.`,
      openGraph: {
        title: `Analytics | ${event.name}`,
        description: `Event analytics for ${event.name}`,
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
      title: 'Event Analytics',
      description: 'View event analytics and performance data.',
    };
  }
}

export default function AnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

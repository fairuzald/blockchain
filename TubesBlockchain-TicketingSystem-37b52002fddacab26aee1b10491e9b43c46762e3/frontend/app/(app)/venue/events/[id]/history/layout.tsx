import type { Metadata } from 'next';

// Mock data - In production, this would come from an API
const VENUE_EVENTS = [
  { id: 'ev_1', name: 'Taylor Swift: The Eras Tour' },
  { id: 'ev_2', name: 'Coldplay: Music of the Spheres' },
  { id: 'ev_3', name: 'TechCrunch Disrupt 2026' },
];

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const event = VENUE_EVENTS.find(e => e.id === resolvedParams.id);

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
}

export default function VenueEventHistoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

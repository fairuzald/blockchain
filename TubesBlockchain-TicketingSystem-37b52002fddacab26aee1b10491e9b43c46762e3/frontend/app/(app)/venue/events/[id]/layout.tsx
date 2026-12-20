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
}

export default function VenueEventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

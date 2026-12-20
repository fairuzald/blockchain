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
}

export default function VenueEventScanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

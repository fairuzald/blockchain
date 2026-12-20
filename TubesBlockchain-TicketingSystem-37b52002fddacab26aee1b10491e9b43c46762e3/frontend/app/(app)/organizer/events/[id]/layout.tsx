import type { Metadata } from 'next';

// Mock data - In production, this would come from an API
const MY_EVENTS = [
  { id: '1', name: 'Taylor Swift: The Eras Tour' },
  { id: '2', name: 'TechCrunch Disrupt 2026' },
  { id: '3', name: 'Coldplay: Music of the Spheres' },
];

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const event = MY_EVENTS.find(e => e.id === resolvedParams.id);

  if (!event) {
    return {
      title: 'Event Details',
      description: 'View event details and management options.',
    };
  }

  return {
    title: event.name,
    description: `Manage ${event.name}. View sales data, ticket performance, and update event details.`,
    openGraph: {
      title: `${event.name} | Organizer Dashboard`,
      description: `Manage ${event.name}`,
      type: 'website',
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function OrganizerEventDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

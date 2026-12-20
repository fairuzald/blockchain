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
      title: 'Edit Event',
      description: 'Edit event details.',
    };
  }

  return {
    title: `Edit - ${event.name}`,
    description: `Edit ${event.name}. Update event details, ticket tiers, and venue information.`,
    openGraph: {
      title: `Edit ${event.name} | Organizer Dashboard`,
      description: `Edit ${event.name}`,
      type: 'website',
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function EditEventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

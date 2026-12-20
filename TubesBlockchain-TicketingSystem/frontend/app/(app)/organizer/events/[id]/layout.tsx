import type { Metadata } from 'next';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await params;

  return {
    title: 'Event Details',
    description: 'View event details and management options.',
    openGraph: {
      title: 'Event Details | Organizer Dashboard',
      description: 'Manage your event',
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

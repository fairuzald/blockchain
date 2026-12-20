import type { Metadata } from 'next';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await params;

  return {
    title: `Edit Event`,
    description: 'Edit event details, ticket tiers, and venue information.',
    openGraph: {
      title: `Edit Event | Organizer Dashboard`,
      description: 'Edit event details',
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

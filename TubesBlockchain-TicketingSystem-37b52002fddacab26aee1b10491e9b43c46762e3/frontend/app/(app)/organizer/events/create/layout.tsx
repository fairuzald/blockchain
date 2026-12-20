import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create New Event',
  description:
    'Create a new event on TixChain. Set up your event details, ticket tiers, venue information, and start selling blockchain-verified tickets.',
  openGraph: {
    title: 'Create New Event | Organizer Dashboard',
    description: 'Create a new event and start selling tickets',
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function CreateEventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

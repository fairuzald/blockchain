import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Organizer Dashboard',
    template: '%s | Organizer Dashboard',
  },
  description:
    'Manage your events, track sales, and analyze performance with TixChain organizer dashboard. Blockchain-powered event management.',
  keywords: [
    'event management',
    'organizer dashboard',
    'event analytics',
    'ticket sales',
  ],
  openGraph: {
    title: 'Organizer Dashboard | TixChain',
    description: 'Manage your events and track performance',
    type: 'website',
  },
  robots: {
    index: false, // Private dashboard
    follow: false,
  },
};

export default function OrganizerLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

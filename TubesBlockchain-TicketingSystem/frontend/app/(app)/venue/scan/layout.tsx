import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Assigned Events',
  description:
    'View and manage all events assigned to your venue. Scan tickets, track check-ins, and manage crowd flow.',
  openGraph: {
    title: 'Venue Events | Venue Manager',
    description:
      'View and manage events assigned to your venue for ticket scanning',
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function VenueEventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

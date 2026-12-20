import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Manage Events',
  description:
    'View and manage all your events. Track ticket sales, revenue, and event performance. Edit, cancel, or view analytics for your events.',
  openGraph: {
    title: 'Manage Events | Organizer Dashboard',
    description:
      'View and manage your events, track sales, and analyze performance',
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function OrganizerEventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

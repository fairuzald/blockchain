import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
  description:
    'View your organizer dashboard. Track total revenue, ticket sales, page views, and active events at a glance.',
  openGraph: {
    title: 'Dashboard | Organizer Dashboard',
    description: 'Your organizer dashboard overview',
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

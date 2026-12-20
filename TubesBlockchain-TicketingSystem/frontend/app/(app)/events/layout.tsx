import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Browse Events',
  description:
    'Discover and book tickets for concerts, festivals, sports events, and more. Secure blockchain-based ticketing with NFT technology.',
  keywords: [
    'events',
    'concerts',
    'festivals',
    'sports events',
    'buy tickets',
    'event tickets',
  ],
  openGraph: {
    title: 'Browse Events | TixChain',
    description:
      'Discover and book tickets for concerts, festivals, sports events, and more.',
    type: 'website',
  },
};

export default function EventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

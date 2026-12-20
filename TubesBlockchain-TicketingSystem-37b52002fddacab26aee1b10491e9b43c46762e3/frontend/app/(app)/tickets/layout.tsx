import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Tickets',
  description:
    'View and manage all your purchased event tickets. Access your blockchain-verified NFT tickets, view QR codes, and download or transfer tickets.',
  keywords: [
    'my tickets',
    'NFT tickets',
    'event tickets',
    'ticket wallet',
    'blockchain tickets',
  ],
  openGraph: {
    title: 'My Tickets | TixChain',
    description: 'View and manage all your purchased event tickets',
    type: 'website',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function TicketsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

import type { Metadata } from 'next';

// Mock data - In production, this would come from an API
const ALL_EVENTS = [
  { id: 1, name: 'Wonder Girls 2010 Wonder Girls World Tour San Francisco' },
  { id: 2, name: 'JYJ 2011 JYJ Worldwide Concert Barcelona' },
  {
    id: 3,
    name: "2011 Super Junior SM Town Live '10 World Tour New York City",
  },
];

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const event = ALL_EVENTS.find(e => e.id === Number(resolvedParams.id));

  if (!event) {
    return {
      title: 'Checkout',
      description: 'Complete your ticket purchase.',
    };
  }

  return {
    title: `Checkout - ${event.name}`,
    description: `Complete your ticket purchase for ${event.name}. Secure blockchain-based transaction with NFT ticket delivery.`,
    openGraph: {
      title: `Checkout | ${event.name}`,
      description: `Complete your ticket purchase for ${event.name}`,
      type: 'website',
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

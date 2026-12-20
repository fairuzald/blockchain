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
      title: 'Select Seats',
      description: 'Select your seats for this event.',
    };
  }

  return {
    title: `Select Seats - ${event.name}`,
    description: `Choose your seats for ${event.name}. Select from VIP, Premium, and Regular seating options. Reserve your spot for an unforgettable experience.`,
    openGraph: {
      title: `Select Seats | ${event.name}`,
      description: `Choose your seats for ${event.name}`,
      type: 'website',
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default function ReservationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

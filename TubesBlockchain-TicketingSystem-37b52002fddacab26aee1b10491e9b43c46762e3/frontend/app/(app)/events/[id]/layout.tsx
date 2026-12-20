import type { Metadata } from 'next';

// Mock data - In production, this would come from an API
const ALL_EVENTS = [
  {
    id: 1,
    name: 'Wonder Girls 2010 Wonder Girls World Tour San Francisco',
    description:
      "We'll get you directly seated and inside for you to enjoy the show. Don't miss this incredible K-Pop experience.",
    venue: 'The Warfield',
    city: 'San Francisco, CA',
    startDate: '2026-04-14T19:00:00',
    imageUrl:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
    category: 'Music',
    price: '$150',
  },
  {
    id: 2,
    name: 'JYJ 2011 JYJ Worldwide Concert Barcelona',
    description:
      'Directly seated and inside for you to enjoy the show. A night of spectacular performance.',
    venue: 'Poble Espanyol',
    city: 'Barcelona, Spain',
    startDate: '2026-08-20T20:00:00',
    imageUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1000&auto=format&fit=crop',
    category: 'Music',
    price: '€200',
  },
  {
    id: 3,
    name: "2011 Super Junior SM Town Live '10 World Tour New York City",
    description:
      'Directly seated and inside for you to enjoy the show. The ultimate SM Town experience.',
    venue: 'Madison Square Garden',
    city: 'New York City, USA',
    startDate: '2026-09-18T18:30:00',
    imageUrl:
      'https://images.unsplash.com/photo-1459749411177-d4a428c3e8cb?q=80&w=1000&auto=format&fit=crop',
    category: 'Music',
    price: '$300',
  },
];

interface Params {
  id: string;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  // In production, fetch event data from API
  const event = ALL_EVENTS.find((e) => e.id === Number(params.id));

  if (!event) {
    return {
      title: 'Event Not Found',
      description: 'The event you are looking for could not be found.',
    };
  }

  const eventDate = new Date(event.startDate);
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return {
    title: event.name,
    description: `${event.description} Get tickets for ${event.name} at ${event.venue} in ${event.city}. ${formattedDate}. Starting from ${event.price}.`,
    keywords: [
      event.name,
      event.category,
      event.venue,
      event.city,
      'tickets',
      'event tickets',
      'blockchain tickets',
      'NFT tickets',
    ],
    openGraph: {
      title: `${event.name} | TixChain`,
      description: `Get tickets for ${event.name} at ${event.venue}`,
      type: 'website',
      images: [
        {
          url: event.imageUrl,
          width: 1200,
          height: 630,
          alt: event.name,
        },
      ],
      siteName: 'TixChain',
    },
    twitter: {
      card: 'summary_large_image',
      title: event.name,
      description: `Get tickets for ${event.name} at ${event.venue}`,
      images: [event.imageUrl],
    },
  };
}

export default function EventDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

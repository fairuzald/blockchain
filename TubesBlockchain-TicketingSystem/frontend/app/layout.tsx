import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { Toaster } from 'sonner';
import { Providers } from './providers';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  variable: '--font-poppins',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: {
    default: 'TixChain - Blockchain Ticketing Platform',
    template: '%s | TixChain',
  },
  description:
    'Secure blockchain-based event ticketing platform. Buy, sell, and manage event tickets with NFT technology. Transparent, fraud-proof, and fully decentralized.',
  keywords: [
    'blockchain ticketing',
    'NFT tickets',
    'event tickets',
    'crypto tickets',
    'decentralized ticketing',
    'ticket marketplace',
  ],
  authors: [{ name: 'TixChain' }],
  creator: 'TixChain',
  publisher: 'TixChain',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  ),
  openGraph: {
    title: 'TixChain - Blockchain Ticketing Platform',
    description:
      'Secure blockchain-based event ticketing platform. Buy, sell, and manage event tickets with NFT technology.',
    url: '/',
    siteName: 'TixChain',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TixChain - Blockchain Ticketing Platform',
    description:
      'Secure blockchain-based event ticketing platform. Buy, sell, and manage event tickets with NFT technology.',
    creator: '@tixchain',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <Toaster position="top-center" richColors />
        </Providers>
      </body>
    </html>
  );
}

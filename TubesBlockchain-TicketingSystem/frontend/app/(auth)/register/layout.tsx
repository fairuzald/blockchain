import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Create Account',
  description:
    'Join TixChain - the future of event ticketing. Create your account to buy, sell, and manage blockchain-based event tickets.',
  openGraph: {
    title: 'Create Account | TixChain',
    description: 'Join TixChain - the future of event ticketing',
    type: 'website',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Login',
  description:
    'Login to your TixChain account to manage your tickets, create events, and access your blockchain wallet.',
  openGraph: {
    title: 'Login | TixChain',
    description: 'Access your TixChain account',
    type: 'website',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

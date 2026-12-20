import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Verify Email',
  description:
    'Verify your email address to complete your TixChain registration and access your account.',
  openGraph: {
    title: 'Verify Email | TixChain',
    description: 'Verify your email address on TixChain',
    type: 'website',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function VerifyEmailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

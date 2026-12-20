import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Reset Password',
  description:
    'Create a new password for your TixChain account. Secure your blockchain ticketing account with a strong password.',
  openGraph: {
    title: 'Reset Password | TixChain',
    description: 'Create a new password for your account',
    type: 'website',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

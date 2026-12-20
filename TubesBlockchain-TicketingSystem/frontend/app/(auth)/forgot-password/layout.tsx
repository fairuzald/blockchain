import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Forgot Password',
  description:
    'Reset your TixChain password. Enter your email to receive a password reset link and regain access to your account.',
  openGraph: {
    title: 'Forgot Password | TixChain',
    description: 'Reset your TixChain account password',
    type: 'website',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Profile',
  description:
    'Manage your TixChain profile. Update your personal information, wallet address, and account settings.',
  openGraph: {
    title: 'My Profile | TixChain',
    description: 'Manage your TixChain profile and account settings',
    type: 'website',
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

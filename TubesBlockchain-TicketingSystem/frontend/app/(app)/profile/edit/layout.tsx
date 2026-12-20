import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit Profile',
  description:
    'Update your TixChain profile information. Change your name, bio, wallet address, and other account details.',
  openGraph: {
    title: 'Edit Profile | TixChain',
    description: 'Update your TixChain profile information',
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function EditProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

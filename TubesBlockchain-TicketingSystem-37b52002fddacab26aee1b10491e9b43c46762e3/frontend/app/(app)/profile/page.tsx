'use client';

import { ProfileForm } from '@/components/profile/ProfileForm';

// MOCK DATA FOR VIEW
const USER_DATA = {
  fullName: 'Fairuz Zamrody',
  displayName: 'fairuz.eth',
  phone: '+62 812 3456 7890',
  ensName: 'fairuz.eth',
  walletAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d89A21',
  avatar: 'https://github.com/shadcn.png',
  bio: 'Blockchain enthusiast and event organizer. Building the future of ticketing on-chain.',
  role: 'Organizer',
};

export default function ProfilePage() {
  return (
    <div className="bg-slate-50/50 dark:bg-slate-900 font-sans text-slate-900 pb-20 relative">
      {/* BACKGROUND PATTERN */}
      <div className="fixed inset-0 pointer-events-none opacity-40 mix-blend-multiply">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      <div className="container mx-auto px-6 py-32 relative z-10">
        <ProfileForm initialData={USER_DATA} isEditing={false} />
      </div>
    </div>
  );
}

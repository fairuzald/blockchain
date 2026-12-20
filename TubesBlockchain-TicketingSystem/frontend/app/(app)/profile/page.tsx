'use client';

import { ProfileForm } from '@/components/profile/ProfileForm';
import { safeApiCall } from '@/lib/api';
import { getApiUsersProfile } from '@/sdk/output/sdk.gen';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ProfilePage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      const data = await safeApiCall(getApiUsersProfile(), {
        errorMessage: 'Failed to fetch profile',
      });

      if (data) {
        setProfileData({
          fullName: data.fullName || '',
          displayName: data.displayName || '',
          phone: data.phone || '',
          ensName: data.ensName || '',
          walletAddress: data.walletAddress || '',
          role: data.role,
          avatar: data.avatarUrl || '',
          email: data.email || '',
        });
      }
      setLoading(false);
    }
    fetchProfile();
  }, []);

  return (
    <div className="bg-slate-50/50 dark:bg-slate-900 font-sans text-slate-900 pb-20 relative">
      {/* BACKGROUND PATTERN */}
      <div className="fixed inset-0 pointer-events-none opacity-40 mix-blend-multiply">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[24px_24px]" />
      </div>

      <div className="container mx-auto px-6 py-32 relative z-10">
        {loading ? (
          <div className="flex h-[50vh] w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <ProfileForm initialData={profileData} isEditing={false} />
          </div>
        )}
      </div>
    </div>
  );
}

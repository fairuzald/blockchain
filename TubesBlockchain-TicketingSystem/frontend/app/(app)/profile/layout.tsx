'use client';

import { useRequireAuth } from '@/lib/auth';

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuth = useRequireAuth();

  if (!isAuth) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}

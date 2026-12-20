'use client';

import { useRequireRole } from '@/lib/auth';
import { Role } from '@/lib/constants';

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-gray-600">Verifying access...</p>
      </div>
    </div>
  );
}

export default function OrganizerLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoading, hasAccess } = useRequireRole(Role.ORGANIZER);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!hasAccess) {
    return null; // Will redirect in useRequireRole
  }

  return <>{children}</>;
}

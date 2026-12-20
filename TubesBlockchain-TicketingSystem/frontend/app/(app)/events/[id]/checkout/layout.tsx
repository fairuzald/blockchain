'use client';
import { useRequireRole } from '@/lib/auth';
import { Role } from '@/lib/constants';

function CheckoutGuard({ children }: { children: React.ReactNode }) {
  'use client';

  const { isLoading, hasAccess } = useRequireRole(Role.BUYER);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return null;
  }

  return <>{children}</>;
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CheckoutGuard>{children}</CheckoutGuard>;
}

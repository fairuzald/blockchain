'use client';

import { Footer } from '@/components/elements/Footer';
import { Navbar } from '@/components/elements/Navbar';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { UserProvider } from '@/contexts/UserContext';
import { usePathname } from 'next/navigation';
import React from 'react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isScanPage = pathname?.includes('/scan/');
  return (
    <QueryProvider>
      <UserProvider>
        <div className="flex flex-col min-h-screen">
          {!isScanPage && <Navbar variant="solid" />}
          <main className="flex-1">{children}</main>
          {!isScanPage && <Footer />}
        </div>
      </UserProvider>
    </QueryProvider>
  );
}

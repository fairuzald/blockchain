import { Footer } from '@/components/elements/Footer';
import { Navbar } from '@/components/elements/Navbar';
import React from 'react';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar variant="solid" />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

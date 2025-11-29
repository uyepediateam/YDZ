import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="flex flex-col">
        <Header />
        <main className="flex-1 p-4 lg:p-6 md:ml-64">
          {children}
        </main>
      </div>
    </div>
  );
}

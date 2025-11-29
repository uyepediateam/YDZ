import React from 'react';
import { UserCircle } from 'lucide-react';
// import { ModeToggle } from '@/components/ui/mode-toggle'; // Skip for now to fix build

export function Header() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:ml-64">
      <div className="w-full flex-1">
        {/* Breadcrumb or Search could go here */}
        <h1 className="font-semibold text-lg">Dashboard</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
           <span className="text-sm font-medium hidden sm:inline-block">Admin User</span>
           <div className="rounded-full bg-secondary p-1">
             <UserCircle className="h-5 w-5" />
           </div>
        </div>
      </div>
    </header>
  );
}

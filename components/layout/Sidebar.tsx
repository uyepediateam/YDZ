'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Box,
  CreditCard,
  LogOut,
  Settings,
  UserCircle
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Inventory', href: '/dashboard/inventory/accounts', icon: Package, sub: [
    { label: 'Accounts', href: '/dashboard/inventory/accounts' },
    { label: 'Items', href: '/dashboard/inventory/items' },
    { label: 'Services', href: '/dashboard/inventory/services' },
  ]},
  { label: 'Sales & Orders', href: '/dashboard/sales/history', icon: ShoppingCart, sub: [
    { label: 'New Sale', href: '/dashboard/sales/new' },
    { label: 'History', href: '/dashboard/sales/history' },
  ]},
  { label: 'Finance', href: '/dashboard/finance', icon: CreditCard, sub: [
    { label: 'Overview', href: '/dashboard/finance' },
    { label: 'Expenses', href: '/dashboard/finance/expenses' },
    { label: 'Withdrawals', href: '/dashboard/finance/withdrawals' },
  ]},
  { label: 'Channels', href: '/dashboard/channels', icon: Box },
  { label: 'Customers', href: '/dashboard/customers', icon: UserCircle },
  { label: 'Admin', href: '/dashboard/admin', icon: Users, sub: [
    { label: 'Staff', href: '/dashboard/admin/users' },
    { label: 'Audit Logs', href: '/dashboard/admin/logs' },
  ]},
  { label: 'Settings', href: '/dashboard/settings/currency', icon: Settings, sub: [
      { label: 'Currency', href: '/dashboard/settings/currency' }
  ]}
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden border-r bg-muted/40 md:block w-64 h-screen fixed left-0 top-0 overflow-y-auto">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Package className="h-6 w-6" />
          <span className="">YDCD</span>
        </Link>
      </div>
      <div className="flex-1">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4 mt-4 gap-1">
          {NAV_ITEMS.map((item) => {
             const Icon = item.icon;
             const isActive = pathname === item.href || (item.sub && item.sub.some(s => pathname.startsWith(s.href)));

             return (
               <div key={item.href} className="mb-1">
                 {item.sub ? (
                   <>
                      <div className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all",
                        isActive ? "bg-muted text-primary" : ""
                      )}>
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </div>
                      <div className="ml-9 mt-1 space-y-1 border-l pl-2">
                        {item.sub.map((sub) => (
                           <Link
                            key={sub.href}
                            href={sub.href}
                            className={cn(
                              "block rounded-md px-3 py-1.5 text-muted-foreground transition-all hover:text-primary",
                              pathname === sub.href ? "text-primary font-semibold bg-muted/50" : ""
                            )}
                           >
                             {sub.label}
                           </Link>
                        ))}
                      </div>
                   </>
                 ) : (
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                        isActive ? "bg-muted text-primary" : ""
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                 )}
               </div>
             )
          })}
        </nav>
      </div>
      <div className="mt-auto p-4 border-t">
          <form action="/api/auth/logout" method="POST">
             <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-destructive">
               <LogOut className="h-4 w-4" />
               Sign Out
             </button>
          </form>
      </div>
    </div>
  );
}

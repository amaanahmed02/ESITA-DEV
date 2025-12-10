
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Folder, ClipboardList, BadgeCheck, LogOut, CircleUser } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { title: 'Dashboard', href: '/dashboard', icon: CircleUser },
  { title: 'Student List', href: '/dashboard/students', icon: ClipboardList },
  { title: 'Projects', href: '/dashboard/projects', icon: Folder },
  { title: 'Evaluation', href: '/dashboard/evaluation', icon: BadgeCheck },
];

export default function AppSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="sticky top-0 h-screen w-64 flex-col border-r bg-sidebar text-sidebar-foreground shadow-sm hidden md:flex">
      <div className="p-6 flex items-center gap-3">
         <div className="bg-primary p-2 rounded-full">
            <CircleUser className="h-6 w-6 text-primary-foreground" />
          </div>
        <Link href="/dashboard" className="flex items-center">
          <span className="text-2xl font-bold font-headline text-primary">ESITA</span>
        </Link>
      </div>
      <ScrollArea className="flex-1 px-4">
        <nav className="flex flex-col items-start space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Button
                key={item.title}
                variant="ghost"
                className={cn(
                  "w-full justify-start h-11 text-base px-4",
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground' // No hover change for active item
                    : 'hover:bg-sidebar-accent/10'
                )}
                asChild
              >
                <Link href={item.href}>
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.title}
                </Link>
              </Button>
            );
          })}
        </nav>
      </ScrollArea>
       <div className="mt-auto p-4 border-t border-sidebar-border">
          <Button variant="ghost" className="w-full justify-start text-base" onClick={logout}>
              <LogOut className="mr-3 h-5 w-5" />
              Logout
          </Button>
      </div>
    </aside>
  );
}

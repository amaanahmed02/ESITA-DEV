
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Home, Users, FolderKanban, ClipboardCheck } from 'lucide-react';
import { siteConfig } from '@/config/site';

const navItems = [
  { title: 'Dashboard', href: '/dashboard', icon: Home },
  { title: 'Student List', href: '/dashboard/students', icon: Users },
  { title: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
  { title: 'Evaluation', href: '/dashboard/evaluation', icon: ClipboardCheck },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 h-screen w-64 flex-col border-r bg-sidebar text-sidebar-foreground shadow-md hidden md:flex">
      <div className="p-4">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <span className="text-xl font-bold font-headline text-sidebar-primary">{siteConfig.name}</span>
        </Link>
      </div>
      <ScrollArea className="flex-1 px-2">
        <nav className="flex flex-col space-y-1">
          {navItems.map((item) => (
            <Button
              key={item.title}
              variant={pathname.startsWith(item.href) && item.href !== '/dashboard' || pathname === item.href ? 'secondary' : 'ghost'}
              className={cn(
                "w-full justify-start",
                (pathname.startsWith(item.href) && item.href !== '/dashboard' || pathname === item.href)
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent/90'
                  : 'hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
              )}
              asChild
            >
              <Link href={item.href}>
                <item.icon className="mr-2 h-4 w-4" />
                {item.title}
              </Link>
            </Button>
          ))}
        </nav>
      </ScrollArea>
    </aside>
  );
}

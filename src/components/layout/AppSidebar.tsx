
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Home, Users, FolderKanban, ClipboardCheck, FileText, Settings, LogOut } from 'lucide-react';
import type { UserRole } from '@/types';
import { siteConfig } from '@/config/site';
import { useAuth } from '@/contexts/AuthContext';

interface AppSidebarProps {
  userRole: UserRole;
}

const adminNavItems = [
  { title: 'Dashboard', href: '/dashboard', icon: Home },
  { title: 'Student List', href: '/dashboard/students', icon: Users },
  { title: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
  { title: 'Evaluation', href: '/dashboard/evaluation', icon: ClipboardCheck },
];

const studentNavItems = [
  { title: 'Dashboard', href: '/dashboard', icon: Home },
  { title: 'My Projects', href: '/dashboard/projects', icon: FolderKanban }, // Students see their projects here
  { title: 'My Evaluations', href: '/dashboard/my-evaluations', icon: FileText },
];

export default function AppSidebar({ userRole }: AppSidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const navItems = (userRole === 'Admin' || userRole === 'Faculty') ? adminNavItems : studentNavItems;

  return (
    <aside className="sticky top-0 h-screen w-64 flex-col border-r bg-sidebar text-sidebar-foreground shadow-md hidden md:flex">
      <div className="p-4">
        <Link href="/dashboard" className="flex items-center space-x-2">
          {/* You can add a logo here if you have one */}
          {/* <img src="/logo.png" alt="AcademiaPro Logo" className="h-8 w-auto" /> */}
          <span className="text-xl font-bold font-headline text-sidebar-primary">{siteConfig.name}</span>
        </Link>
      </div>
      <ScrollArea className="flex-1 px-2">
        <nav className="flex flex-col space-y-1">
          {navItems.map((item) => (
            <Button
              key={item.title}
              variant={pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href)) ? 'secondary' : 'ghost'}
              className={cn(
                "w-full justify-start",
                (pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href)))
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
      <div className="p-4 border-t border-sidebar-border space-y-1">
        <Button variant="ghost" className="w-full justify-start hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground">
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </Button>
        <Button variant="ghost" onClick={logout} className="w-full justify-start hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground">
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}

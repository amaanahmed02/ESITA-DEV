
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import AppHeader from '@/components/layout/AppHeader';
import AppSidebar from '@/components/layout/AppSidebar'; // For desktop
import { Loader2, ArrowLeft, LogOut, CircleUser } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Home,
  Users,
  FolderKanban,
  ClipboardCheck,
  Menu as MenuIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { addHistoryItem } from '@/lib/history';
import { getProjectById, getActivityById, getStudentById } from '@/data/mock';

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: Home,
    keywords: ['dashboard'],
  },
  {
    title: 'Student List',
    href: '/dashboard/students',
    icon: Users,
    keywords: ['student'],
  },
  {
    title: 'Projects',
    href: '/dashboard/projects',
    icon: FolderKanban,
    keywords: ['project'],
  },
  {
    title: 'Evaluation',
    href: '/dashboard/evaluation',
    icon: ClipboardCheck,
    keywords: ['evaluation', 'report'],
  },
];

const getPageTitle = (pathname: string): string | null => {
  const parts = pathname.split('/').filter(Boolean);

  // Handle specific dynamic routes first
  if (pathname.includes('/evaluation/') && parts.length > 2 && !pathname.endsWith('/evaluation')) {
    if (parts.length > 3) {
      const activityId = parts[parts.length - 2];
      const studentId = parts[parts.length - 1];
      const activity = getActivityById(activityId);
      const student = getStudentById(studentId);
      if (activity && student) {
        return `Evaluating ${student.name} for ${activity.name}`;
      }
    }
    return 'Student Evaluation';
  }
  
  if (pathname.includes('/projects/') && parts.length > 3 && pathname.includes('/rubric')) {
    const activityId = parts[parts.length - 2]; // activityId is before 'rubric'
    const activity = getActivityById(activityId);
    return activity ? `Manage Rubric: ${activity.name}` : 'Manage Rubric';
  }

  if (pathname.includes('/projects/') && parts.length > 2 && !pathname.endsWith('/projects')) {
    const projectId = parts[parts.length - 1];
    const project = getProjectById(projectId);
    return project ? `Project: ${project.title}` : 'Project Details';
  }
  
  if (pathname.includes('/students/') && parts.length > 2 && !pathname.endsWith('/students')) {
      const studentId = parts[parts.length - 1];
      const student = getStudentById(studentId);
      return student ? `Profile: ${student.name}`: 'Student Profile';
  }

  // Handle main navigation items
  const navItem = navItems.find((item) => pathname.startsWith(item.href));
  return navItem ? navItem.title : null;
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);
  
  useEffect(() => {
    // *** STRICTLY DO NOT ADD THE MAIN DASHBOARD PAGE TO THE HISTORY ***
    if (pathname === '/dashboard') {
        return;
    }
      
    const title = getPageTitle(pathname);
    // Find the associated nav item type, default to 'Dashboard' if it's a sub-page without a clear parent
    const navItem = navItems.find((item) => pathname.startsWith(item.href)) || navItems[0];
    
    if (title && navItem) {
        addHistoryItem({
            href: pathname,
            title: title,
            type: navItem.title as any, 
        });
    }
  }, [pathname]);

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  const mainNavLinks = navItems.map((item) => item.href);
  const showBackButton = !mainNavLinks.includes(pathname);

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <AppSidebar />

      {/* Mobile Sidebar */}
      <Sheet open={isMobileSheetOpen} onOpenChange={setIsMobileSheetOpen}>
        <SheetContent
          side="left"
          className="w-64 p-0 bg-sidebar text-sidebar-foreground flex flex-col"
        >
          <SheetHeader className="p-4 border-b border-sidebar-border flex-row items-center gap-3">
            <div className="bg-primary p-2 rounded-full">
              <CircleUser className="h-6 w-6 text-primary-foreground" />
            </div>
            <SheetTitle>
              <Link
                href="/dashboard"
                className="flex items-center"
                onClick={() => setIsMobileSheetOpen(false)}
              >
                <span className="text-2xl font-bold font-headline text-primary">
                  ESITA
                </span>
              </Link>
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4 py-2">
            <nav className="flex flex-col items-start space-y-2">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Button
                    key={item.title}
                    variant="ghost"
                    className={cn(
                      'w-full justify-start h-11 text-base px-4',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent/90'
                        : 'hover:bg-sidebar-accent/10'
                    )}
                    asChild
                    onClick={() => setIsMobileSheetOpen(false)}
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
          <SheetFooter className="mt-auto p-4 border-t border-sidebar-border">
            <Button
              variant="ghost"
              className="w-full justify-start text-base"
              onClick={() => {
                logout();
                setIsMobileSheetOpen(false);
              }}
            >
              <LogOut className="mr-3 h-5 w-5" />
              Logout
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          userName={user.name || ''}
          onMenuButtonClick={() => setIsMobileSheetOpen(true)}
        />
        <main className="relative flex-1 overflow-y-auto p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            {showBackButton && (
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}
          </div>
          {children}
          <Toaster />
        </main>
      </div>
    </div>
  );
}

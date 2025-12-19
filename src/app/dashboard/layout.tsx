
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
  Folder,
  ClipboardList,
  BadgeCheck,
  Menu as MenuIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { addHistoryItem } from '@/lib/history';
import { getProjectById, getActivityById, getStudentById } from '@/data/mock';
import GlobalFilters from '@/components/layout/GlobalFilters';
import { useIsMobile } from '@/hooks/use-mobile';
import { FilterProvider } from '@/contexts/FilterContext';

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: CircleUser,
    keywords: ['dashboard'],
  },
  {
    title: 'Student List',
    href: '/dashboard/students',
    icon: ClipboardList,
    keywords: ['student'],
  },
  {
    title: 'Projects',
    href: '/dashboard/projects',
    icon: Folder,
    keywords: ['project'],
  },
  {
    title: 'Evaluation',
    href: '/dashboard/evaluation',
    icon: BadgeCheck,
    keywords: ['evaluation', 'report'],
  },
];

const getPageTitle = (pathname: string): string | null => {
  const parts = pathname.split('/').filter(Boolean); // e.g., ['dashboard', 'projects', 'p16...', 'activities', 'a16...', 'rubric']

  if (pathname === '/dashboard') return null;

  // Handle base-level pages first
  const mainNavItem = navItems.find(item => item.href === pathname);
  if (mainNavItem) {
    return mainNavItem.title;
  }

  // Dynamic route for evaluating a specific student for a specific activity
  // /dashboard/evaluation/[activityId]/[studentId]
  if (parts[1] === 'evaluation' && parts.length === 4) {
    const activityId = parts[2];
    const studentId = parts[3];
    const activity = getActivityById(activityId);
    const student = getStudentById(studentId);
    if (activity && student) {
      return `Evaluating ${student.name} for ${activity.name}`;
    }
    return 'Student Evaluation';
  }

  // Dynamic route for managing an activity's rubric
  // /dashboard/projects/[projectId]/activities/[activityId]/rubric
  if (parts[1] === 'projects' && parts[3] === 'activities' && parts.length === 6 && parts[5] === 'rubric') {
    const activityId = parts[4];
    const activity = getActivityById(activityId);
    return activity ? `Manage Rubric: ${activity.name}` : 'Manage Rubric';
  }

  // Dynamic route for viewing an activity's rubric/evaluation page
  // /dashboard/projects/[projectId]/activities/[activityId]/evaluation
  if (parts[1] === 'projects' && parts[3] === 'activities' && parts.length === 6 && parts[5] === 'evaluation') {
    const activityId = parts[4];
    const activity = getActivityById(activityId);
    return activity ? `View Rubric: ${activity.name}` : 'View Rubric';
  }
  
  // Dynamic route for a specific project
  // /dashboard/projects/[projectId]
  if (parts[1] === 'projects' && parts.length === 3) {
    const projectId = parts[2];
    const project = getProjectById(projectId);
    return project ? `Project: ${project.title}` : 'Project Details';
  }

  // Dynamic route for a specific student's profile
  // /dashboard/students/[studentId]
  if (parts[1] === 'students' && parts.length === 3) {
    const studentId = parts[2];
    const student = getStudentById(studentId);
    return student ? `Profile: ${student.name}` : 'Student Profile';
  }

  // Fallback for other pages under a main nav item
  const parentNavItem = navItems.find(item => item.href !== '/dashboard' && pathname.startsWith(item.href));
  return parentNavItem ? parentNavItem.title : null;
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
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);
  
  useEffect(() => {
    if (pathname === '/dashboard' || !user) {
        return;
    }
      
    const title = getPageTitle(pathname);
    const navItem = navItems.find((item) => pathname.startsWith(item.href) && item.href !== '/dashboard') || navItems.find(item => item.title === 'Projects');
    
    if (title && navItem) {
        addHistoryItem({
            href: pathname,
            title: title,
            type: navItem.title as any, 
        }, user.id);
    }
  }, [pathname, user]);

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  const mainNavLinks = navItems.map((item) => item.href);
  const showBackButton = !mainNavLinks.includes(pathname);
  const isDashboard = pathname === '/dashboard';

  return (
    <FilterProvider>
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
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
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

        <div className="flex flex-1 flex-col bg-muted/30 overflow-y-auto">
          <AppHeader
            userName={user.name || ''}
            onMenuButtonClick={() => setIsMobileSheetOpen(true)}
          />
          <main className="flex-1">
              <div className="container mx-auto max-w-7xl px-4 py-2 md:p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                      <div className="flex items-center gap-2">
                          {showBackButton && (
                          <Button variant="outline" size="sm" onClick={() => router.back()}>
                              <ArrowLeft className="mr-2 h-4 w-4" />
                              Back
                          </Button>
                          )}
                          {isDashboard && <h1 className="text-3xl font-bold">Welcome back, {user.name}!</h1>}
                      </div>
                      <div className="w-full md:w-auto">
                          <GlobalFilters />
                      </div>
                  </div>
                  <div className="bg-background rounded-lg shadow-sm p-4 md:p-6">
                      {children}
                  </div>
              </div>
          </main>
          <Toaster />
        </div>
      </div>
    </FilterProvider>
  );
}

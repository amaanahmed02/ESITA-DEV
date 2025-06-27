
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import AppHeader from '@/components/layout/AppHeader';
import AppSidebar from '@/components/layout/AppSidebar'; // For desktop
import { Loader2, Home, Users, FolderKanban, ClipboardCheck, FileText, Settings, Menu as MenuIcon, LogOut, Building, CalendarDays, ArrowLeft } from 'lucide-react'; // Added icons
import { Toaster } from '@/components/ui/toaster';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'; // For mobile sidebar, Added SheetHeader, SheetTitle
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';
import { siteConfig } from '@/config/site';
import { Separator } from '@/components/ui/separator';

// Navigation items (copied from AppSidebar for use in Sheet)
const adminNavItems = [
  { title: 'Dashboard', href: '/dashboard', icon: Home },
  { title: 'Student List', href: '/dashboard/students', icon: Users },
  { title: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
  { title: 'Evaluation', href: '/dashboard/evaluation', icon: ClipboardCheck },
];

const studentNavItems = [
  { title: 'Dashboard', href: '/dashboard', icon: Home },
  { title: 'My Projects', href: '/dashboard/projects', icon: FolderKanban },
  { title: 'My Evaluations', href: '/dashboard/my-evaluations', icon: FileText },
];


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, role, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  const sessionInfo = user ? `${user.academicYear || 'N/A'} - Sem ${user.semester || 'N/A'}` : 'N/A';
  const userInfo = user ? `${user.department || 'N/A'}, ${user.institution || 'N/A'}` : 'N/A';
  const currentRole = role || 'Student';
  const navItems = (currentRole === 'Admin' || currentRole === 'Faculty') ? adminNavItems : studentNavItems;
  
  const handleLogout = () => {
    setIsMobileSheetOpen(false);
    logout();
  };

  // Show back button only on pages deeper than the main dashboard sections
  const showBackButton = pathname.split('/').length > 3;

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar - original AppSidebar, hidden on mobile */}
      <AppSidebar userRole={currentRole} />

      {/* Mobile Sidebar - using Sheet */}
      <Sheet open={isMobileSheetOpen} onOpenChange={setIsMobileSheetOpen}>
        <SheetContent side="left" className="w-64 p-0 bg-sidebar text-sidebar-foreground flex flex-col">
          <SheetHeader className="p-4 border-b border-sidebar-border">
            <SheetTitle>
              <Link href="/dashboard" className="flex items-center space-x-2" onClick={() => setIsMobileSheetOpen(false)}>
                <span className="text-xl font-bold font-headline text-sidebar-primary">{siteConfig.name}</span>
              </Link>
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="flex-1 px-2 py-2">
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
                  onClick={() => setIsMobileSheetOpen(false)}
                >
                  <Link href={item.href}>
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.title}
                  </Link>
                </Button>
              ))}
            </nav>
          </ScrollArea>
          
          {/* User Info and Actions Footer for Mobile */}
          <div className="mt-auto p-4 border-t border-sidebar-border">
            <div className="space-y-2 text-sm mb-4">
              <div className="font-semibold text-sidebar-foreground truncate">{user.name}</div>
              <div className="flex items-center gap-2 text-sidebar-foreground/80">
                <CalendarDays className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{sessionInfo}</span>
              </div>
              <div className="flex items-center gap-2 text-sidebar-foreground/80">
                <Building className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{userInfo}</span>
              </div>
            </div>
            <Separator className="my-2 bg-sidebar-border/50" />
            <nav className="space-y-1">
              <Button 
                variant="ghost" 
                className="w-full justify-start hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                onClick={() => {
                  // Navigate to settings or close sheet, for now just close
                  setIsMobileSheetOpen(false); 
                  // router.push('/dashboard/settings'); // Example if settings page exists
                }}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
              <Button 
                variant="ghost" 
                onClick={handleLogout}
                className="w-full justify-start hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </nav>
          </div>
        </SheetContent>
      </Sheet>
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          userName={user.name || ''}
          sessionInfo={sessionInfo}
          userInfo={userInfo}
          onMenuButtonClick={() => setIsMobileSheetOpen(true)}
        />
        {/* The architectural-bg class is applied here for the main content area */}
        <main className="relative flex-1 overflow-y-auto p-4 md:p-6 architectural-bg">
          {/* Content Layer */}
          <div className="flex items-center gap-2 mb-4">
              {showBackButton && (
                <Button variant="outline" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard">
                  <Home className="mr-2 h-4 w-4" />
                  Home
                </Link>
              </Button>
          </div>
          {/* The children will be rendered on top of the CSS background pattern */}
          {children}
          <Toaster />
        </main>
      </div>
    </div>
  );
}

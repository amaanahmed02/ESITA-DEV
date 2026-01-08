
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { UserCircle, Menu, LogOut, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import GlobalFilters from './GlobalFilters';


interface AppHeaderProps {
  userName: string;
  onMenuButtonClick?: () => void;
}

export default function AppHeader({ userName, onMenuButtonClick }: AppHeaderProps) {
  const { user, logout, role } = useAuth();
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const isMobile = useIsMobile();
  const isDashboard = typeof window !== 'undefined' && window.location.pathname === '/dashboard';


  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-background border-b">
        <div className="container flex h-16 items-center px-4 md:px-6">
          {/* Left side: Menu button for mobile */}
           <div className="flex items-center gap-2 md:hidden">
            {onMenuButtonClick && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onMenuButtonClick}
                className="md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            )}
             <Link href="/dashboard" className="text-2xl font-bold font-headline text-primary">ESITA</Link>
          </div>


          {/* Right side: Theme and User icon */}
          <div className="flex items-center gap-2 md:gap-4 ml-auto">
            {!isDashboard && <GlobalFilters />}
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <Button variant="ghost" size="icon" className="group flex items-center gap-1.5 sm:gap-2 min-w-0 rounded-full transition-colors">
                    <UserCircle className="h-7 w-7 text-primary flex-shrink-0 transition-colors" />
                    <span className="sr-only">User Menu</span>
                 </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setShowLogoutAlert(true)}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      
      <AlertDialog open={showLogoutAlert} onOpenChange={setShowLogoutAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
            <AlertDialogDescription>
                This will clear all mock data for all users (projects, students, evaluations, etc.) and reset the application to its initial state.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={logout} className={cn(
                "bg-destructive text-destructive-foreground hover:bg-destructive/90"
            )}>
              Log Out & Clear Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}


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
            <span className="text-2xl font-bold font-headline text-primary">ESITA</span>
          </div>

          {/* Center: Filters for non-students */}
          <div className="hidden md:flex flex-1 justify-center">
             {role !== 'Student' && <GlobalFilters />}
          </div>


          {/* Right side: Theme and User icon */}
          <div className="flex items-center gap-2 md:gap-4 ml-auto">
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
                <DropdownMenuItem onClick={() => {
                  if (isMobile) {
                    setShowLogoutAlert(true)
                  } else {
                    logout();
                  }
                }}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
         {/* Mobile filters below header */}
        {role !== 'Student' && (
          <div className="md:hidden container px-4 pb-2 border-b">
            <GlobalFilters />
          </div>
        )}
      </header>
      
      <AlertDialog open={showLogoutAlert} onOpenChange={setShowLogoutAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
            <AlertDialogDescription>
              You will be returned to the login page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={logout} className={cn(
                "bg-destructive text-destructive-foreground hover:bg-destructive/90"
            )}>
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}


"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, UserCircle, CalendarDays, Building, Menu } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/config/site';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '@/lib/utils';

interface AppHeaderProps {
  userName: string;
  sessionInfo: string; // e.g., "2023-2024 - Semester 1"
  userInfo: string; // e.g., "Computer Science, Tech University"
  onMenuButtonClick?: () => void;
}

export default function AppHeader({ userName, sessionInfo, userInfo, onMenuButtonClick }: AppHeaderProps) {
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4 md:px-6">
        {/* Left side: Menu button and site name */}
        <div className="flex items-center gap-2">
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
          <Link href="/dashboard" className="text-xl md:text-2xl font-bold font-headline text-primary flex-shrink-0">
            {siteConfig.name}
          </Link>
        </div>

        {/* Center section for user info on larger screens */}
        <div className="hidden md:flex flex-1 justify-center items-center px-4">
            <div className="flex items-center divide-x divide-border text-sm text-muted-foreground">
                <div className="flex items-center pr-3" title="Session & Academic Year">
                    <CalendarDays className="mr-1.5 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{sessionInfo}</span>
                </div>
                <div className="flex items-center pl-3" title="Department & Institution">
                    <Building className="mr-1.5 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{userInfo}</span>
                </div>
            </div>
        </div>

        {/* Right side: User menu and logout button */}
        <div className="flex items-center gap-2 md:gap-4 ml-auto">
          <Link href="/dashboard" className="group flex items-center gap-1.5 sm:gap-2 min-w-0 hover:bg-accent hover:text-accent-foreground p-2 rounded-md transition-colors">
            <UserCircle className="h-5 w-5 text-primary flex-shrink-0 transition-colors group-hover:text-accent-foreground" />
            <span className="text-sm font-medium truncate transition-colors group-hover:text-accent-foreground">{userName}</span>
          </Link>
          <ThemeToggle />
          <Button variant="ghost" size="sm" onClick={logout} aria-label="Logout" className="flex-shrink-0">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline ml-1">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

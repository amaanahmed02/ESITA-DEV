
"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, UserCircle, CalendarDays, Building, Menu } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/config/site';
import Link from 'next/link';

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
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left side */}
        <div className="flex items-center gap-2">
            {/* Mobile Menu Button */}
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
        
        {/* Right side */}
        <div className="flex items-center gap-2 md:gap-4">
          
          {/* Session/User Info - visible on md and larger screens */}
          <div className="hidden md:flex items-center divide-x divide-border text-sm text-muted-foreground">
            <div className="flex items-center pr-3" title="Session & Academic Year">
              <CalendarDays className="mr-1.5 h-4 w-4 flex-shrink-0" />
              <span className="truncate">{sessionInfo}</span>
            </div>
            <div className="flex items-center pl-3" title="Department & Institution">
              <Building className="mr-1.5 h-4 w-4 flex-shrink-0" />
              <span className="truncate">{userInfo}</span>
            </div>
          </div>

          {/* User Avatar and Name - always visible */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0"> {/* min-w-0 helps with truncation */}
             <UserCircle className="h-5 w-5 text-primary flex-shrink-0" />
            <span className="text-sm font-medium truncate">{userName}</span> {/* truncate ensures long names don't break layout */}
          </div>

          {/* Logout Button - always visible */}
          <Button variant="ghost" size="sm" onClick={logout} aria-label="Logout" className="flex-shrink-0">
            <LogOut className="h-4 w-4" /> {/* Icon is always visible */}
            <span className="hidden sm:inline ml-1">Logout</span> {/* Text "Logout" visible on sm screens and up */}
          </Button>
        </div>
      </div>
    </header>
  );
}

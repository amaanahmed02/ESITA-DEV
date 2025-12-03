
"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, UserCircle, Menu } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/config/site';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';

interface AppHeaderProps {
  userName: string;
  onMenuButtonClick?: () => void;
}

export default function AppHeader({ userName, onMenuButtonClick }: AppHeaderProps) {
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

        {/* Center section - can be used for global search or other features later */}
        <div className="hidden md:flex flex-1 justify-center items-center px-4">
            {/* Future elements can go here */}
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

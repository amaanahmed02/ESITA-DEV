
"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { UserCircle, Menu } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';

interface AppHeaderProps {
  userName: string;
  onMenuButtonClick?: () => void;
}

export default function AppHeader({ userName, onMenuButtonClick }: AppHeaderProps) {
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 w-full bg-transparent">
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

        {/* Right side: Theme and User icon */}
        <div className="flex items-center gap-2 md:gap-4 ml-auto">
          <ThemeToggle />
          <Link href="/dashboard" className="group flex items-center gap-1.5 sm:gap-2 min-w-0 p-2 rounded-md transition-colors">
            <UserCircle className="h-6 w-6 text-primary flex-shrink-0 transition-colors" />
          </Link>
        </div>
      </div>
    </header>
  );
}

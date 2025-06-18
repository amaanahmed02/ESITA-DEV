"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, UserCircle, CalendarDays, Building, Briefcase } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { siteConfig } from '@/config/site';
import Link from 'next/link';

interface AppHeaderProps {
  userName: string;
  sessionInfo: string; // e.g., "2023-2024 - Semester 1"
  userInfo: string; // e.g., "Computer Science, Tech University"
}

export default function AppHeader({ userName, sessionInfo, userInfo }: AppHeaderProps) {
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-6">
        <Link href="/dashboard" className="text-2xl font-bold font-headline text-primary">
          {siteConfig.name}
        </Link>
        
        <div className="flex items-center space-x-6">
          <div className="hidden md:flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center" title="Session & Academic Year">
              <CalendarDays className="mr-1.5 h-4 w-4" />
              <span>{sessionInfo}</span>
            </div>
            <div className="flex items-center" title="Department & Institution">
              <Building className="mr-1.5 h-4 w-4" />
              <span>{userInfo}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
             <UserCircle className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">{userName}</span>
          </div>

          <Button variant="ghost" size="sm" onClick={logout} aria-label="Logout">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}

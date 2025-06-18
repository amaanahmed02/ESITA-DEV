"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import AppHeader from '@/components/layout/AppHeader';
import AppSidebar from '@/components/layout/AppSidebar';
import { Loader2 } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, role } = useAuth();
  const router = useRouter();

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

  const sessionInfo = user ? `${user.academicYear} - Sem ${user.semester}` : 'N/A';
  const userInfo = user ? `${user.department}, ${user.institution}` : 'N/A';

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar userRole={role || 'Student'} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          userName={user.name}
          sessionInfo={sessionInfo}
          userInfo={userInfo}
        />
        <main className="flex-1 overflow-y-auto p-6 bg-muted/30">
          {children}
          <Toaster />
        </main>
      </div>
    </div>
  );
}

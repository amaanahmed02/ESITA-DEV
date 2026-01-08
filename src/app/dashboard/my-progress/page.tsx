
"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { mockStudents } from '@/data/mock';

export default function MyProgressPage() {
  const { user, role, isLoading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (isLoading) return;

    if (role !== 'Student') {
      router.replace('/dashboard');
      return;
    }
    
    if (user) {
        const student = mockStudents.find(s => s.userId === user.id);
        if (student) {
            router.replace(`/dashboard/students/${student.id}`);
        } else {
             // Handle case where student record isn't found for the user
            console.error("Student record not found for this user.");
            router.replace('/dashboard');
        }
    }
  }, [user, role, isLoading, router]);

  return (
    <div className="p-4 text-center">
      Redirecting to your progress report...
    </div>
  );
}


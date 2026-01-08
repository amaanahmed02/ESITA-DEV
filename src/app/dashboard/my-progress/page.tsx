
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { mockStudents } from '@/data/mock';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MyProgressRedirectPage() {
  const { user, role, isLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (isLoading) {
      return; // Wait until authentication is resolved
    }

    if (role !== 'Student' || !user) {
      // This should ideally not be hit due to layout checks, but as a safeguard:
      router.replace('/dashboard');
      return;
    }

    // Find the student record associated with the logged-in user
    const studentRecord = mockStudents.find(s => s.userId === user.id);

    if (studentRecord) {
      // Redirect to the canonical student profile page
      router.replace(`/dashboard/students/${studentRecord.id}`);
    } else {
      // Handle the case where no student record is found for the user
      toast({
        title: "Student Record Not Found",
        description: "We could not find your performance data. Please contact support.",
        variant: "destructive"
      });
      router.replace('/dashboard');
    }
  }, [user, role, isLoading, router, toast]);

  // Display a loading state while the redirect is being processed
  return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="ml-3">Loading your progress report...</p>
    </div>
  );
}

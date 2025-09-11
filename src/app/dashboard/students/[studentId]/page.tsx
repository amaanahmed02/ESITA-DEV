
"use client";

import React, { useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getStudentById, getStudentEvaluation, getStudentActivityStatus, mockProjects, getActivityById } from '@/data/mock';
import type { Student, ActivityStatus, StudentEvaluation } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ListChecks, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';

// Dynamically import the chart components
const PerformanceChart = dynamic(() => import('@/components/charts/PerformanceChart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[300px] w-full" />,
});

const getInitials = (name: string) => {
  if (!name) return "";
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

export default function StudentProfilePage() {
  const params = useParams();
  const studentId = params.studentId as string;
  const { user, role } = useAuth();
  const router = useRouter();

  const student: Student | undefined = getStudentById(studentId);
  
  useEffect(() => {
    if (role === 'Student' && user?.id !== student?.userId) {
      router.replace('/dashboard');
    }
  }, [role, user, student, router]);

  const overallPerformanceData = useMemo(() => {
    if (!studentId) return [];

    const evaluatedActivities = mockProjects.flatMap(project =>
      project.activities.map(activity => {
        const evaluation = getStudentEvaluation(studentId, activity.id);
        if (evaluation && evaluation.totalScore !== undefined) {
          return {
            name: activity.name,
            performance: evaluation.totalScore,
          };
        }
        return null;
      }).filter(Boolean)
    );
    
    return evaluatedActivities as { name: string; performance: number }[];
  }, [studentId]);

  if (role && role !== 'Admin' && role !== 'Faculty') {
    if (user?.id !== student?.userId) {
      if (typeof window !== 'undefined') router.replace('/dashboard');
      return <div className="p-4">Access Denied. You can only view your own profile.</div>;
    }
  }
  
  if (!student) {
    return <div className="p-4 text-center">Student not found.</div>;
  }
  
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center space-x-4">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-3xl bg-primary text-primary-foreground">{getInitials(student.name)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-3xl font-headline">{student.name}</CardTitle>
            <CardDescription className="text-lg">Roll No: {student.rollNo}</CardDescription>
          </div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-xl font-headline">
            <TrendingUp className="mr-2 h-5 w-5 text-primary" />
            Overall Performance by Activity
          </CardTitle>
          <CardDescription>A summary of scores achieved across all evaluated activities.</CardDescription>
        </CardHeader>
        <CardContent>
          {overallPerformanceData.length > 0 ? (
            <PerformanceChart data={overallPerformanceData} />
          ) : (
            <p className="text-muted-foreground text-center py-8">No evaluated activities with scores available yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

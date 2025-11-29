

"use client";

import React, { useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getStudentById, getStudentEvaluation, mockProjects } from '@/data/mock';
import type { Student } from '@/types';
import { evaluationLevels } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ListChecks } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';
import { Separator } from '@/components/ui/separator';

const StackedCriteriaChart = dynamic(() => import('@/components/charts/StackedCriteriaChart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[450px] w-full" />,
});

const getInitials = (name: string) => {
  if (!name) return "";
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

const MAX_SCORE_PER_CRITERIA = Math.max(...evaluationLevels.map(l => l.score));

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

  const evaluatedActivitiesData = useMemo(() => {
    if (!studentId) return [];

    return mockProjects.flatMap(project =>
      project.allActivities.map(activity => {
        const evaluation = getStudentEvaluation(studentId, activity.id);
        if (!evaluation || evaluation.totalScore === undefined || activity.criteria.length === 0) {
          return null;
        }

        const criteriaScores = activity.criteria.map(criterion => {
          const critEval = evaluation.criteriaEvaluations.find(ce => ce.criteriaId === criterion.id);
          let achieved = 0;
          if (critEval && MAX_SCORE_PER_CRITERIA > 0) {
            // 'achieved' is the actual percentage contribution to the final score
            achieved = parseFloat(((critEval.score / MAX_SCORE_PER_CRITERIA) * criterion.weightage).toFixed(2));
          }
          // 'performance' is how well they did on that criterion (0-100 scale)
          const performance = criterion.weightage > 0 ? (achieved / criterion.weightage) * 100 : 0;
          
          return {
            name: criterion.text,
            weightage: criterion.weightage,
            achieved: achieved,
            performance: performance,
            yOffset: 0, // Placeholder, will be calculated later
          };
        });

        // Determine highest and lowest performing criteria
        let highestPerf = -1;
        let lowestPerf = 101;
        criteriaScores.forEach(c => {
            if(c.performance > highestPerf) highestPerf = c.performance;
            if(c.performance < lowestPerf) lowestPerf = c.performance;
        });

        // Avoid highlighting if all performances are the same or if there's only one criterion
        const allSame = criteriaScores.length <= 1 || criteriaScores.every(c => c.performance === (criteriaScores[0]?.performance || 0));

        return {
          name: activity.name,
          totalAchieved: evaluation.totalScore,
          maxPossible: 100, // Always 100%
          overallComment: evaluation.overallComment,
          criteria: criteriaScores.map(c => ({
              ...c,
              isHighest: !allSame && c.performance === highestPerf,
              isLowest: !allSame && c.performance === lowestPerf,
          })),
        };
      }).filter(item => item !== null)
    ) as { name: string, totalAchieved: number, maxPossible: number, overallComment?: string, criteria: any[] }[];
  }, [studentId]);

  if (role && role !== 'Admin' && role !== 'Faculty' && user?.id !== student?.userId) {
      if (typeof window !== 'undefined') router.replace('/dashboard');
      return <div className="p-4">Access Denied. You can only view your own profile.</div>;
  }
  
  if (!student) {
    return <div className="p-4 text-center">Student not found.</div>;
  }
  
  const activitiesForChart = evaluatedActivitiesData.filter(d => d.criteria.length > 0);

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader className="flex flex-col sm:flex-row items-center space-x-0 sm:space-x-4 space-y-4 sm:space-y-0">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-3xl bg-primary text-primary-foreground">{getInitials(student.name)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-3xl font-headline text-center sm:text-left">{student.name}</CardTitle>
            <CardDescription className="text-lg text-center sm:text-left">Roll No: {student.rollNo}</CardDescription>
          </div>
        </CardHeader>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl font-headline">
            <ListChecks className="mr-3 h-6 w-6 text-primary" />
            Detailed Performance Breakdown
          </CardTitle>
          <CardDescription>A detailed breakdown of performance across all evaluated activities. Each bar is divided by criteria, showing achieved score within the maximum possible weightage.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {activitiesForChart.length > 0 ? (
            <>
              <StackedCriteriaChart data={activitiesForChart} />
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Overall Comments</h3>
                {activitiesForChart.filter(a => a.overallComment).length > 0 ? (
                  activitiesForChart.map(activity => activity.overallComment ? (
                     <div key={activity.name} className="p-3 border rounded-md bg-muted/50">
                        <h4 className="font-semibold text-primary">{activity.name}</h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{activity.overallComment}</p>
                    </div>
                  ) : null)
                ) : (
                  <p className="text-sm text-muted-foreground">No overall comments were provided for these activities.</p>
                )}
              </div>
            </>
          ) : (
            <p className="text-muted-foreground text-center py-8">No evaluated activities with detailed criteria available yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

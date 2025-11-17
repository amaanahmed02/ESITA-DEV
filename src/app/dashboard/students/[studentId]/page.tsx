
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

const CriteriaPerformanceChart = dynamic(() => import('@/components/charts/CriteriaPerformanceChart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[350px] w-full" />,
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

    const data = mockProjects.flatMap(project =>
      project.activities.map(activity => {
        const evaluation = getStudentEvaluation(studentId, activity.id);
        if (evaluation && evaluation.totalScore !== undefined && activity.criteria.length > 0) {
          const chartData = activity.criteria.map(criterion => {
            const critEval = evaluation.criteriaEvaluations.find(ce => ce.criteriaId === criterion.id);
            let achievedScore = 0;
            if (critEval && MAX_SCORE_PER_CRITERIA > 0) {
                achievedScore = (critEval.score / MAX_SCORE_PER_CRITERIA) * criterion.weightage;
            }
            return {
              name: criterion.text,
              weightage: criterion.weightage,
              achieved: parseFloat(achievedScore.toFixed(2)),
            };
          });

          return {
            activityName: activity.name,
            projectName: project.title,
            totalScore: evaluation.totalScore,
            overallComment: evaluation.overallComment,
            chartData: chartData,
          };
        }
        return null;
      }).filter((item): item is NonNullable<typeof item> => item !== null)
    );
    
    return data as { activityName: string, projectName: string, totalScore: number, overallComment?: string, chartData: { name: string; weightage: number; achieved: number }[] }[];
  }, [studentId]);

  if (role && role !== 'Admin' && role !== 'Faculty' && user?.id !== student?.userId) {
      if (typeof window !== 'undefined') router.replace('/dashboard');
      return <div className="p-4">Access Denied. You can only view your own profile.</div>;
  }
  
  if (!student) {
    return <div className="p-4 text-center">Student not found.</div>;
  }
  
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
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
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-2xl font-headline">
            <ListChecks className="mr-3 h-6 w-6 text-primary" />
            Detailed Performance Breakdown
          </CardTitle>
          <CardDescription>Performance breakdown for each evaluated activity based on rubric criteria.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {evaluatedActivitiesData.length > 0 ? (
            evaluatedActivitiesData.map((activityData, index) => (
              <div key={index}>
                {index > 0 && <Separator className="mb-8" />}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                    <h3 className="text-xl font-semibold text-primary">{activityData.activityName}</h3>
                     <p className="text-sm text-muted-foreground">Project: {activityData.projectName}</p>
                    <p className="font-bold text-lg">Overall Score: {activityData.totalScore.toFixed(2)}%</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    The chart below shows the maximum weightage for each criterion (gray bar) versus the score you achieved (colored bar). 
                    Your best-performing criterion is highlighted in <span className="text-green-600 font-semibold">green</span>, and your weakest is in <span className="text-red-600 font-semibold">red</span>.
                  </p>
                  <CriteriaPerformanceChart data={activityData.chartData} />

                  {activityData.overallComment && (
                    <div className="pt-4">
                        <h4 className="font-semibold text-md mb-2">Overall Comments from Faculty:</h4>
                        <p className="text-sm text-muted-foreground p-4 border rounded-md bg-muted/50 whitespace-pre-wrap">
                            {activityData.overallComment}
                        </p>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-center py-8">No evaluated activities with detailed criteria available yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

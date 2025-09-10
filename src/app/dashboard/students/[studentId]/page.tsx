
"use client";

import React, { useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getStudentById, getStudentEvaluation, getStudentActivityStatus, getEvaluationLevelById, mockProjects, getActivityById } from '@/data/mock';
import type { Student, ActivityStatus, StudentEvaluation, Criteria, EvaluationLevel } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, ListChecks, TrendingUp } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';

// Dynamically import the chart components
const CriteriaPerformanceChart = dynamic(() => import('@/components/charts/CriteriaPerformanceChart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[300px] w-full" />,
});

const getInitials = (name: string) => {
  if (!name) return "";
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

const MAX_SCORE_PER_CRITERIA = 5; // from evaluationLevels score

export default function StudentProfilePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const studentId = params.studentId as string;
  const activityIdFromQuery = searchParams.get('activityId');
  const { user, role } = useAuth();
  const router = useRouter();

  const student: Student | undefined = getStudentById(studentId);
  
  useEffect(() => {
    if (role === 'Student' && user?.id !== student?.userId) {
      router.replace('/dashboard');
    }
  }, [role, user, student, router]);

  if (role && role !== 'Admin' && role !== 'Faculty') {
    if (user?.id !== student?.userId) {
      if (typeof window !== 'undefined') router.replace('/dashboard');
      return <div className="p-4">Access Denied. You can only view your own profile.</div>;
    }
  }
  
  const studentActivities = mockProjects.reduce((acc, project) => {
    project.activities.forEach(activity => {
      const status = getStudentActivityStatus(studentId, activity.id);
      const evaluation = getStudentEvaluation(studentId, activity.id);
      if (status || evaluation) { // Show activity if there's a status or an evaluation
        acc.push({
          projectId: project.id,
          projectTitle: project.title,
          activityId: activity.id,
          activityName: activity.name,
          status: status?.status || 'Pending',
          evaluation: evaluation
        });
      }
    });
    return acc;
  }, [] as Array<{projectId: string, projectTitle: string, activityId: string, activityName: string, status: ActivityStatus['status'], evaluation?: StudentEvaluation}>);

  if (!student) {
    return <div className="p-4 text-center">Student not found.</div>;
  }
  
  const getActivityEvaluationDetails = (evaluation: StudentEvaluation) => {
    const activity = getActivityById(evaluation.activityId);
    if (!activity) return null;
    
    // Data for the new chart
    const chartData = activity.criteria.map(criterion => {
        const critEval = evaluation.criteriaEvaluations.find(ce => ce.criteriaId === criterion.id);
        const achievedScore = critEval ? (critEval.score / MAX_SCORE_PER_CRITERIA) * criterion.weightage : 0;
        
        return {
            name: criterion.text,
            weightage: criterion.weightage,
            achieved: parseFloat(achievedScore.toFixed(2)),
        };
    });

    return {
      activityName: activity.name,
      chartData: chartData,
      overallComment: evaluation.overallComment
    };
  };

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
            <ListChecks className="mr-2 h-5 w-5 text-primary" />
            Activity Overview
          </CardTitle>
          <CardDescription>Status and detailed performance breakdown for assigned activities.</CardDescription>
        </CardHeader>
        <CardContent>
          {studentActivities.length > 0 ? (
            <div className="space-y-4">
              {studentActivities.map(item => {
                const isHighlighted = item.activityId === activityIdFromQuery;
                const evaluationDetails = item.evaluation ? getActivityEvaluationDetails(item.evaluation) : null;
                
                return (
                  <Card key={`${item.projectId}-${item.activityId}`} className={isHighlighted ? "bg-primary/10 border-primary" : "bg-muted/50"}>
                    <CardHeader>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <CardTitle className="text-lg">{item.activityName}</CardTitle>
                          <CardDescription>Project: {item.projectTitle}</CardDescription>
                        </div>
                        <div className="text-right flex-shrink-0">
                           <Badge variant={item.status === 'Completed' ? 'default' : 'secondary'} className="capitalize">
                            {item.status === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                            {item.status}
                          </Badge>
                          {item.evaluation && item.evaluation.totalScore !== undefined && (
                            <p className="text-lg font-bold text-primary mt-1">{item.evaluation.totalScore}%</p>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    {evaluationDetails && (
                         <CardContent className="space-y-4 border-t mt-4 pt-4">
                           <div>
                              <h3 className="font-semibold flex items-center mb-2">
                                <TrendingUp className="mr-2 h-5 w-5 text-primary" />
                                Performance by Criteria
                              </h3>
                              <CriteriaPerformanceChart data={evaluationDetails.chartData} />
                           </div>
                           
                            {evaluationDetails.overallComment && (
                              <>
                                <Separator />
                                <div>
                                  <h4 className="font-semibold mb-1">Overall Comments:</h4>
                                  <p className="text-sm text-muted-foreground p-3 border rounded-md bg-card whitespace-pre-wrap">
                                    {evaluationDetails.overallComment}
                                  </p>
                                </div>
                              </>
                            )}
                         </CardContent>
                      )}
                  </Card>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No activities assigned or progress recorded yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

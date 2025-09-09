
"use client";

import React, { useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getStudentById, getStudentEvaluation, getStudentActivityStatus, getEvaluationLevelById, mockProjects } from '@/data/mock';
import type { Student, ActivityStatus, StudentEvaluation } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, ListChecks, TrendingUp } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';

// Dynamically import the PerformanceChart component
const PerformanceChart = dynamic(() => import('@/components/charts/PerformanceChart'), {
  ssr: false, // This chart component doesn't need to be server-side rendered
  loading: () => <Skeleton className="h-[300px] w-full" />,
});

const getInitials = (name: string) => {
  if (!name) return "";
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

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

  if (role === 'Student' && user?.id !== student.userId) {
    return <div className="p-4">Access Denied. You can only view your own profile.</div>;
  }
  
  const getActivityEvaluationDetails = (evaluation: StudentEvaluation) => {
    const project = mockProjects.find(p => p.activities.some(a => a.id === evaluation.activityId));
    const activity = project?.activities.find(a => a.id === evaluation.activityId);
    if (!activity) return null;
    
    return {
      activityName: activity.name,
      criteria: activity.criteria.map(crit => {
        const critEval = evaluation.criteriaEvaluations.find(ce => ce.criteriaId === crit.id);
        const evalLevel = critEval ? getEvaluationLevelById(critEval.evaluationLevelId) : null;
        return {
          criteriaText: crit.text,
          weightage: crit.weightage,
          evaluation: evalLevel ? evalLevel.name : 'Not Evaluated',
          evaluationDescription: evalLevel ? evalLevel.description : ''
        };
      }),
      overallComment: evaluation.overallComment
    };
  };

  const chartData = studentActivities
    .filter(a => a.evaluation && a.evaluation.totalScore !== undefined)
    .map(a => ({
        name: a.activityName,
        performance: a.evaluation!.totalScore!,
    }));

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
      
      {chartData.length > 0 && (
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center text-xl font-headline">
                    <TrendingUp className="mr-2 h-5 w-5 text-primary" />
                    Performance Overview
                </CardTitle>
                <CardDescription>Performance percentage across completed activities.</CardDescription>
            </CardHeader>
            <CardContent>
                <PerformanceChart data={chartData} />
            </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-xl font-headline">
            <ListChecks className="mr-2 h-5 w-5 text-primary" />
            Activity Overview
          </CardTitle>
          <CardDescription>Status and evaluations for assigned activities.</CardDescription>
        </CardHeader>
        <CardContent>
          {studentActivities.length > 0 ? (
            <div className="space-y-4">
              {studentActivities.map(item => {
                const isHighlighted = item.activityId === activityIdFromQuery;
                return (
                  <Card key={`${item.projectId}-${item.activityId}`} className={isHighlighted ? "bg-primary/10 border-primary" : "bg-muted/50"}>
                    <CardHeader>
                      <CardTitle className="text-lg">{item.activityName}</CardTitle>
                      <CardDescription>Project: {item.projectTitle}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-between items-center">
                      <Badge variant={item.status === 'Completed' ? 'default' : 'secondary'} className="capitalize">
                        {item.status === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                        {item.status}
                      </Badge>
                       {item.evaluation && (
                          <div className="text-right">
                             <p className="text-sm font-medium">Evaluation Complete</p>
                             {item.evaluation.totalScore !== undefined && (
                               <p className="text-lg font-bold text-primary">{item.evaluation.totalScore}%</p>
                             )}
                          </div>
                        )}
                    </CardContent>
                    {(isHighlighted || item.evaluation) && item.evaluation && (() => {
                      const evaluationDetails = getActivityEvaluationDetails(item.evaluation!);
                      if (!evaluationDetails) return null;
                      return (
                         <CardContent className="space-y-4 border-t mt-4 pt-4">
                           <h3 className="font-semibold">Evaluation Breakdown:</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {evaluationDetails.criteria.map((crit, idx) => (
                                <div key={idx} className="p-3 border rounded-md bg-card space-y-1">
                                  <h4 className="font-semibold">{crit.criteriaText}</h4>
                                  <p className="text-sm text-muted-foreground">Weightage: {crit.weightage}%</p>
                                  <p className="text-sm">Evaluation: <Badge variant="secondary">{crit.evaluation}</Badge></p>
                                  <p className="text-xs text-muted-foreground italic">{crit.evaluationDescription}</p>
                                </div>
                              ))}
                            </div>
                            {evaluationDetails.overallComment && (
                              <>
                                <Separator />
                                <div>
                                  <h4 className="font-semibold mb-1">Overall Comments:</h4>
                                  <p className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/30 whitespace-pre-wrap">
                                    {evaluationDetails.overallComment}
                                  </p>
                                </div>
                              </>
                            )}
                         </CardContent>
                      )
                    })()}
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

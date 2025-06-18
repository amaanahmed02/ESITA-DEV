"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getStudentById, mockProjects, getStudentActivityStatus, getStudentEvaluation, getEvaluationLevelById, mockStudentEvaluations } from '@/data/mock';
import type { StudentEvaluation, ActivityStatus, EvaluationLevel } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, CheckCircle, Clock, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';

export default function MyEvaluationsPage() {
  const { user, role } = useAuth();
  const router = useRouter();

  if (role !== 'Student' || !user) {
    if (typeof window !== 'undefined') router.replace('/dashboard');
    return <div className="p-4">Access Denied. This page is for students only.</div>;
  }
  
  // Find student record based on logged-in user. For mock, this is simplified.
  // In a real app, user.id would directly be student.id or student.userId
  const student = mockStudents.find(s => s.name === user.name) || mockStudents.find(s => s.userId === user.id);


  if (!student) {
    return <div className="p-4 text-center">Student profile not found. Please contact administration.</div>;
  }

  // Get all evaluations for this student
  const studentEvaluations = mockStudentEvaluations.filter(se => se.studentId === student.id);

  const getFullEvaluationDetails = (evaluation: StudentEvaluation) => {
    const project = mockProjects.find(p => p.activities.some(a => a.id === evaluation.activityId));
    const activity = project?.activities.find(a => a.id === evaluation.activityId);
    
    if (!activity || !project) return null;

    const activityStatus = getStudentActivityStatus(student.id, activity.id);
    
    return {
      projectId: project.id,
      projectTitle: project.title,
      activityId: activity.id,
      activityName: activity.name,
      status: activityStatus?.status || 'Unknown',
      averageEvaluationLevelId: activityStatus?.averageEvaluationLevelId,
      criteriaEvaluations: activity.criteria.map(crit => {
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


  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center">
            <ListChecks className="mr-3 h-6 w-6 text-primary" /> My Evaluations
          </CardTitle>
          <CardDescription>View detailed feedback and results for your submitted activities.</CardDescription>
        </CardHeader>
      </Card>

      {studentEvaluations.length > 0 ? (
        studentEvaluations.map(evaluation => {
          const details = getFullEvaluationDetails(evaluation);
          if (!details) return null;
          const avgEval = details.averageEvaluationLevelId ? getEvaluationLevelById(details.averageEvaluationLevelId) : null;

          return (
            <Card key={evaluation.id} className="shadow-md">
              <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-xl font-headline">{details.activityName}</CardTitle>
                        <CardDescription>Project: {details.projectTitle}</CardDescription>
                    </div>
                    <div className="text-right space-y-1">
                        <Badge variant={details.status === 'Completed' ? 'default' : 'secondary'} className="capitalize">
                          {details.status === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                          {details.status}
                        </Badge>
                        {avgEval && (
                            <p className="text-xs">Overall: <Badge variant="outline">{avgEval.name}</Badge></p>
                        )}
                    </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                 <Link href={`/dashboard/students/${student.id}?activityId=${details.activityId}`} className="text-sm text-primary hover:underline">
                    View full breakdown on profile page &rarr;
                </Link>
                <Separator/>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {details.criteriaEvaluations.map((crit, idx) => (
                    <div key={idx} className="p-3 border rounded-md bg-card space-y-1">
                      <h4 className="font-semibold">{crit.criteriaText}</h4>
                      <p className="text-sm text-muted-foreground">Weightage: {crit.weightage}%</p>
                      <p className="text-sm">Your Evaluation: <Badge variant="secondary">{crit.evaluation}</Badge></p>
                      <p className="text-xs text-muted-foreground italic">{crit.evaluationDescription}</p>
                    </div>
                  ))}
                </div>
                {details.overallComment && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold mb-1">Overall Comments from Faculty:</h4>
                      <p className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/30 whitespace-pre-wrap">
                        {details.overallComment}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })
      ) : (
        <Card>
          <CardContent className="py-10 text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-lg text-muted-foreground">
              No evaluations found for you yet.
            </p>
            <p className="text-sm text-muted-foreground">
                Complete and submit your activities to receive feedback.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

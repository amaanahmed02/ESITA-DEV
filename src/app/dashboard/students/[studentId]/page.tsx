
"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getStudentById, getStudentEvaluation, getStudentActivityStatus, getActivityById, getProjectById, getEvaluationLevelById, mockProjects } from '@/data/mock';
import type { Student, Activity, Project, StudentEvaluation, ActivityStatus, EvaluationLevel } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CheckCircle, Clock, FileText, ListChecks, Percent, TrendingUp, UserCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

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
  
  // For demo: find all activities this student is involved in across all projects
  // In a real app, this would be a more complex query or pre-calculated data.
  const studentActivities = mockProjects.reduce((acc, project) => {
    project.activities.forEach(activity => {
      const status = getStudentActivityStatus(studentId, activity.id);
      if (status) { // Assuming student is involved if there's a status
        acc.push({
          projectId: project.id,
          projectTitle: project.title,
          activityId: activity.id,
          activityName: activity.name,
          status: status.status,
          averageEvaluationLevelId: status.averageEvaluationLevelId,
        });
      }
    });
    return acc;
  }, [] as Array<{projectId: string, projectTitle: string, activityId: string, activityName: string, status: ActivityStatus['status'], averageEvaluationLevelId?: EvaluationLevel['id']}>);


  if (!student) {
    return <div className="p-4 text-center">Student not found.</div>;
  }

  // Authorization: Admin can see any student. Student can only see their own profile.
  if (role === 'Student' && user?.id !== student.userId && user?.name.toLowerCase() !== student.name.toLowerCase()) { // Comparing by name for mock data if userId isn't set
    // This is a basic check, real app would use student.userId === user.id
    if (typeof window !== 'undefined') router.replace('/dashboard'); // Redirect if not authorized
    return <div className="p-4">Access Denied. You can only view your own profile.</div>;
  }
  
  const getActivityEvaluationDetails = (activityId: string) => {
    const evaluation = getStudentEvaluation(studentId, activityId);
    if (!evaluation) return null;

    const project = mockProjects.find(p => p.activities.some(a => a.id === activityId));
    const activity = project?.activities.find(a => a.id === activityId);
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


  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center space-x-4">
          <Avatar className="h-24 w-24">
             <AvatarImage src={`https://placehold.co/150x150.png`} alt={student.name} data-ai-hint="student avatar"/>
            <AvatarFallback className="text-3xl bg-primary text-primary-foreground">{getInitials(student.name)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-3xl font-headline">{student.name}</CardTitle>
            <CardDescription className="text-lg">Roll No: {student.rollNo}</CardDescription>
            {/* Additional details like department, year could be added if available in Student type */}
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-xl font-headline">
            <ListChecks className="mr-2 h-5 w-5 text-primary" />
            Activity Overview
          </CardTitle>
          <CardDescription>Status and average evaluations for assigned activities.</CardDescription>
        </CardHeader>
        <CardContent>
          {studentActivities.length > 0 ? (
            <div className="space-y-4">
              {studentActivities.map(item => {
                const avgEval = item.averageEvaluationLevelId ? getEvaluationLevelById(item.averageEvaluationLevelId) : null;
                return (
                  <Card key={`${item.projectId}-${item.activityId}`} className="bg-muted/50">
                    <CardHeader>
                      <CardTitle className="text-lg">{item.activityName}</CardTitle>
                      <CardDescription>Project: {item.projectTitle}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-between items-center">
                      <div>
                        <Badge variant={item.status === 'Completed' ? 'default' : 'secondary'} className="capitalize">
                          {item.status === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                          {item.status}
                        </Badge>
                      </div>
                      {avgEval && (
                        <div className="text-right">
                          <p className="text-sm font-medium">Avg. Evaluation:</p>
                          <Badge variant="outline" className="text-primary border-primary">{avgEval.name}</Badge>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground">No activities assigned or progress recorded yet.</p>
          )}
        </CardContent>
      </Card>
      
      {studentActivities.filter(sa => sa.status === 'Completed').map(sa => {
        const evaluationDetails = getActivityEvaluationDetails(sa.activityId);
        if (!evaluationDetails) return null;

        return (
          <Card key={`eval-${sa.activityId}`} className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center text-xl font-headline">
                <FileText className="mr-2 h-5 w-5 text-primary" />
                Detailed Evaluation: {evaluationDetails.activityName}
              </CardTitle>
              <CardDescription>Breakdown of performance for project: {sa.projectTitle}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
          </Card>
        );
      })}

    </div>
  );
}


"use client";
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockStudents, mockProjects, mockActivityStatuses, getEvaluationLevelById } from '@/data/mock';
import type { Student, Activity, ActivityStatus } from '@/types';
import { ClipboardCheck, CheckCircle, Clock, ExternalLink, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface StudentProgressRecord extends Student {
  activityStatus?: ActivityStatus['status'];
  averageEvaluation?: string; // Name of the evaluation level
}

export default function EvaluationPage() {
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const { role } = useAuth();
  const router = useRouter();

  if (role !== 'Admin' && role !== 'Faculty') {
    if (typeof window !== 'undefined') router.replace('/dashboard');
    return <div className="p-4">Access Denied. Only Admins or Faculty can view this page.</div>;
  }

  const allActivities = useMemo(() => {
    const activities: (Activity & { projectId: string, projectTitle: string })[] = [];
    mockProjects.forEach(project => {
      project.activities.forEach(activity => {
        activities.push({ ...activity, projectId: project.id, projectTitle: project.title });
      });
    });
    return activities;
  }, []);

  const studentProgressData = useMemo(() => {
    if (!selectedActivityId) return [];

    return mockStudents.map(student => {
      const statusRecord = mockActivityStatuses.find(
        s => s.studentId === student.id && s.activityId === selectedActivityId
      );
      const evalLevel = statusRecord?.averageEvaluationLevelId 
        ? getEvaluationLevelById(statusRecord.averageEvaluationLevelId) 
        : null;
      
      return {
        ...student,
        activityStatus: statusRecord?.status || 'Pending',
        averageEvaluation: evalLevel?.name || 'N/A',
      };
    });
  }, [selectedActivityId]);

  const selectedActivity = allActivities.find(a => a.id === selectedActivityId);

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center">
            <UserCheck className="mr-3 h-6 w-6 text-primary" /> Student Progress Tracking
          </CardTitle>
          <CardDescription>Monitor student activity completion and evaluation outcomes.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 space-y-2">
            <label htmlFor="activity-select" className="block text-sm font-medium text-gray-700">
              Select Activity to View Progress:
            </label>
            <Select onValueChange={setSelectedActivityId} value={selectedActivityId || ""}>
              <SelectTrigger id="activity-select" className="w-full md:w-[400px]">
                <SelectValue placeholder="Choose an activity..." />
              </SelectTrigger>
              <SelectContent>
                {allActivities.map(activity => (
                  <SelectItem key={activity.id} value={activity.id}>
                    {activity.name} (Project: {activity.projectTitle})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedActivityId && selectedActivity && (
            <div>
              <h3 className="text-lg font-semibold mb-1">Progress for: <span className="text-primary">{selectedActivity.name}</span></h3>
              <p className="text-sm text-muted-foreground mb-4">Project: {selectedActivity.projectTitle}</p>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Sl. No.</TableHead>
                      <TableHead>Roll No.</TableHead>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Activity Status</TableHead>
                      <TableHead>Avg. Evaluation</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentProgressData.length > 0 ? (
                      studentProgressData.map((student, index) => (
                        <TableRow key={student.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>{student.rollNo}</TableCell>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell>
                            <Badge variant={student.activityStatus === 'Completed' ? 'default' : 'secondary'} className="capitalize">
                              {student.activityStatus === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                              {student.activityStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {student.averageEvaluation !== 'N/A' ? (
                               <Badge variant="outline">{student.averageEvaluation}</Badge>
                            ) : (
                                <span className="text-muted-foreground italic">N/A</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" asChild title="View Full Profile">
                              <Link href={`/dashboard/students/${student.id}`}>
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            </Button>
                             {/* Add button to evaluate student for this activity if not evaluated? */}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center h-24">
                          No students found or no progress recorded for this activity.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
          {!selectedActivityId && (
            <div className="text-center py-10">
              <ClipboardCheck className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg text-muted-foreground">Please select an activity to view student progress.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

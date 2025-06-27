
"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardFooter, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockStudents, mockProjects, mockActivityStatuses, getEvaluationLevelById } from '@/data/mock';
import type { Student, Activity, ActivityStatus } from '@/types';
import { ClipboardCheck, CheckCircle, Clock, Edit, FileDown, Filter, UserCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function EvaluationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [filter, setFilter] = useState('All');
  const { role } = useAuth();
  
  useEffect(() => {
    const activityId = searchParams.get('activityId');
    if (activityId && activityId !== selectedActivityId) {
        setSelectedActivityId(activityId);
    }
  }, [searchParams, selectedActivityId]);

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

    let studentsWithStatus = mockStudents.map(student => {
      const statusRecord = mockActivityStatuses.find(
        s => s.studentId === student.id && s.activityId === selectedActivityId
      );
      return {
        ...student,
        status: statusRecord?.status || 'Pending',
      };
    });
    
    if (filter !== 'All') {
        studentsWithStatus = studentsWithStatus.filter(s => s.status === filter);
    }

    return studentsWithStatus;
  }, [selectedActivityId, filter]);

  const selectedActivity = allActivities.find(a => a.id === selectedActivityId);
  
  const handleActivitySelection = (activityId: string) => {
      router.push(`/dashboard/evaluation?activityId=${activityId}`);
  };

  const handleExport = (format: 'Excel' | 'PDF') => {
      toast({
          title: "Export Started",
          description: `Generating ${format} report... (This is a placeholder action)`
      });
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center">
            <UserCheck className="mr-3 h-6 w-6 text-primary" /> Student Evaluation
          </CardTitle>
          <CardDescription>Select an activity to view student progress and conduct evaluations.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 space-y-2">
            <label htmlFor="activity-select" className="block text-sm font-medium text-gray-700">
              Select Activity:
            </label>
            <Select onValueChange={handleActivitySelection} value={selectedActivityId || ""}>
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
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">Student List for: <span className="text-primary">{selectedActivity.name}</span></h3>
                    <p className="text-sm text-muted-foreground">Project: {selectedActivity.projectTitle}</p>
                  </div>
                   <div className="flex flex-wrap gap-2">
                     <Button onClick={() => setFilter('All')} variant={filter === 'All' ? 'default' : 'outline'} size="sm"><Filter className="mr-2 h-4 w-4"/>All</Button>
                     <Button onClick={() => setFilter('Completed')} variant={filter === 'Completed' ? 'default' : 'outline'} size="sm">Completed</Button>
                     <Button onClick={() => setFilter('In Progress')} variant={filter === 'In Progress' ? 'default' : 'outline'} size="sm">In Progress</Button>
                     <Button onClick={() => setFilter('Pending')} variant={filter === 'Pending' ? 'default' : 'outline'} size="sm">Pending</Button>
                   </div>
              </div>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px] text-center">Sl. No.</TableHead>
                      <TableHead>Roll No.</TableHead>
                      <TableHead>Student Name</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentProgressData.length > 0 ? (
                      studentProgressData.map((student, index) => (
                        <TableRow key={student.id}>
                          <TableCell className="text-center">{index + 1}</TableCell>
                          <TableCell>{student.rollNo}</TableCell>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell className="text-center">
                            <Badge 
                                variant={student.status === 'Completed' ? 'default' : (student.status === 'In Progress' ? 'secondary' : 'outline')} 
                                className="capitalize"
                            >
                              {student.status === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                              {student.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button asChild>
                              <Link href={`/dashboard/evaluation/${selectedActivityId}/${student.id}`}>
                                <Edit className="mr-2 h-4 w-4" /> Evaluate
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">
                          No students found for the selected filter.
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
              <p className="mt-4 text-lg text-muted-foreground">Please select an activity to begin evaluation.</p>
            </div>
          )}
        </CardContent>
         {selectedActivityId && (
            <CardFooter className="border-t pt-6 justify-end space-x-2">
                <Button variant="outline" onClick={() => handleExport('PDF')}>
                    <FileDown className="mr-2 h-4 w-4" /> Export as PDF
                </Button>
                <Button variant="outline" onClick={() => handleExport('Excel')}>
                    <FileDown className="mr-2 h-4 w-4" /> Export as Excel
                </Button>
            </CardFooter>
         )}
      </Card>
    </div>
  );
}

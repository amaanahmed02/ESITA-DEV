

"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getMockStudents, mockProjects, getStudentActivityStatus, getProjectStudentScores } from '@/data/mock';
import type { Activity, ActivityStatus, Student } from '@/types';
import { ClipboardCheck, CheckCircle, Clock, Edit, UserCheck, Folder, Activity as ActivityIcon } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Label } from '@/components/ui/label';
import { useFilters } from '@/contexts/FilterContext';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import ProjectTotalScores from '@/components/charts/ProjectTotalScores';

type StatusFilter = ActivityStatus['status'] | 'All';

export default function EvaluationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(searchParams.get('projectId'));
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(searchParams.get('activityId'));
  
  const { user, role } = useAuth();
  const { academicYear, session, semester, filtersSet } = useFilters();

  const [userProjects, setUserProjects] = useState(mockProjects.filter(p => p.adminId === user?.id));
  const [userStudents, setUserStudents] = useState(getMockStudents(user?.id));

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  
  useEffect(() => {
    if (user && filtersSet) {
        setUserProjects(mockProjects.filter(p => 
            p.adminId === user.id &&
            p.academicYear === academicYear &&
            p.session === session &&
            p.semester === semester
        ));
        setUserStudents(getMockStudents(user.id, { academicYear, session, semester }));
    } else {
        setUserProjects([]);
        setUserStudents([]);
        setSelectedProjectId(null);
        setSelectedActivityId(null);
    }
  }, [user, academicYear, session, semester, filtersSet]);


  useEffect(() => {
    if (role && role !== 'Admin' && role !== 'Faculty') {
      router.replace('/dashboard');
    }
  }, [role, router]);

  useEffect(() => {
    const projectId = searchParams.get('projectId');
    const activityId = searchParams.get('activityId');
    setSelectedProjectId(projectId);
    setSelectedActivityId(activityId);
  }, [searchParams]);

  if (role !== 'Admin' && role !== 'Faculty') {
    return <div className="p-4">Access Denied. Only Admins or Faculty can view this page.</div>;
  }
  
  const handleProjectOrActivitySelection = (type: 'project' | 'activity', id: string) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    
    if (type === 'project') {
      currentParams.set('projectId', id);
      // Automatically select 'project-total' when a new project is chosen
      currentParams.set('activityId', 'project-total'); 
      router.push(`/dashboard/evaluation?${currentParams.toString()}`);
    } else { // activity
      currentParams.set('activityId', id);
      router.push(`/dashboard/evaluation?${currentParams.toString()}`);
    }
  };

  const selectedProject = useMemo(() => {
      if (!selectedProjectId) return null;
      return userProjects.find(p => p.id === selectedProjectId) || null;
  }, [selectedProjectId, userProjects]);

  const projectStudentScores = useMemo(() => {
    if (!selectedProjectId) return null;
    return getProjectStudentScores(selectedProjectId);
  }, [selectedProjectId]);

  const projectActivities = useMemo(() => {
      if (!selectedProject) return [];
      return selectedProject.activities;
  }, [selectedProject]);
  
  const selectedActivity = useMemo(() => {
    if(!selectedActivityId || selectedActivityId === 'project-total') return null;
    return projectActivities.find(a => a.id === selectedActivityId) || null;
  }, [selectedActivityId, projectActivities]);

  const studentListWithStatus = useMemo(() => {
    if (!selectedActivity) return [];
    
    return userStudents.map(student => {
      const statusInfo = getStudentActivityStatus(student.id, selectedActivity.id);
      return {
        ...student,
        status: statusInfo?.status || 'Pending',
        score: statusInfo?.totalScore
      };
    });
  }, [userStudents, selectedActivity]);

  const filteredStudentList = useMemo(() => {
    if (statusFilter === 'All') return studentListWithStatus;
    return studentListWithStatus.filter(s => s.status === statusFilter);
  }, [studentListWithStatus, statusFilter]);
  
  const statusButtons: { label: StatusFilter, icon?: React.ElementType }[] = [
    { label: 'All' },
    { label: 'Completed', icon: CheckCircle },
    { label: 'In Progress', icon: Clock },
    { label: 'Pending' }
  ];

  const showProjectTotal = selectedActivityId === 'project-total';

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader className="bg-accent/50 p-6">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-2">
                <CardTitle className="text-2xl font-bold text-accent-foreground flex items-center">
                    <UserCheck className="mr-3 h-6 w-6" /> Student Evaluation
                </CardTitle>
                <CardDescription className="text-accent-foreground/80">
                    Begin by selecting a project and its corresponding activity to access detailed student progress, review submissions, and carry out structured evaluations.
                </CardDescription>
                 <div className="pt-4 flex flex-col md:flex-row gap-4">
                    <div className="space-y-2 flex-1">
                      <Label htmlFor="project-select" className="flex items-center text-sm font-medium">
                        <Folder className="mr-2 h-4 w-4" /> Select Project
                      </Label>
                      <Select onValueChange={(id) => handleProjectOrActivitySelection('project', id)} value={selectedProjectId || ""} disabled={!filtersSet}>
                        <SelectTrigger id="project-select" className="w-full bg-background">
                          <SelectValue placeholder="Choose a project..." />
                        </SelectTrigger>
                        <SelectContent>
                          {userProjects.map(project => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                     <div className="space-y-2 flex-1">
                      <Label htmlFor="activity-select" className="flex items-center text-sm font-medium">
                        <ActivityIcon className="mr-2 h-4 w-4" /> Select Activity
                      </Label>
                      <Select onValueChange={(id) => handleProjectOrActivitySelection('activity', id)} value={selectedActivityId || ""} disabled={!selectedProjectId}>
                        <SelectTrigger id="activity-select" className="w-full bg-background">
                          <SelectValue placeholder="Choose an activity..." />
                        </SelectTrigger>
                        <SelectContent>
                           <SelectItem value="project-total">Project Total</SelectItem>
                           {projectActivities.map(activity => (
                                <SelectItem key={activity.id} value={activity.id}>{activity.name}</SelectItem>
                           ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
            </div>
             <div className="flex-shrink-0">
                 <Image 
                    src="/images/Evaluation.png"
                    alt="Teacher evaluating student's work"
                    width={200}
                    height={160}
                    className="hidden md:block rounded-md"
                 />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {!filtersSet ? (
             <div className="text-center py-10">
              <ClipboardCheck className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg text-muted-foreground">
                Please select an academic year, session, and semester to continue.
              </p>
            </div>
          ) : !selectedProjectId ? (
             <div className="text-center py-10">
              <ClipboardCheck className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg text-muted-foreground">
                Please select a project to view evaluations.
              </p>
            </div>
          ) : showProjectTotal ? (
             projectStudentScores ? (
                <ProjectTotalScores data={projectStudentScores} />
             ) : (
                <div className="text-center py-10">Loading project scores...</div>
             )
          ) : selectedActivity ? (
            <div className="mt-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">Student List for: <span className="text-primary">{selectedActivity.name}</span></h3>
                    <p className="text-sm text-muted-foreground">Project: {selectedProject?.title}</p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-md bg-muted">
                      {statusButtons.map(({ label }) => (
                          <Button 
                              key={label} 
                              variant={statusFilter === label ? "default" : "ghost"} 
                              size="sm"
                              onClick={() => setStatusFilter(label)}
                              className={cn("h-8 px-3", statusFilter === label && "shadow-sm")}
                          >
                            {label}
                          </Button>
                      ))}
                  </div>
              </div>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Sl. No.</TableHead>
                      <TableHead>Roll No.</TableHead>
                      <TableHead>Student Name</TableHead>
                      <TableHead className="text-center">Score</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudentList.length > 0 ? (
                      filteredStudentList.map((student, index) => (
                        <TableRow key={student.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>{student.rollNo}</TableCell>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell className="text-center">
                            {student.score !== undefined && student.score !== null ? `${student.score.toFixed(2)}%` : <span className="text-muted-foreground">N/A</span>}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={student.status === 'Completed' ? 'default' : student.status === 'In Progress' ? 'secondary' : 'outline'} className="capitalize">
                               {student.status === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                                {student.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button asChild style={{ backgroundColor: '#ff751f', color: 'white' }}>
                              <Link href={`/dashboard/evaluation/${selectedActivityId}/${student.id}`}>
                                <Edit className="mr-2 h-4 w-4" /> Evaluate
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center h-24">
                          No students match the current filter.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : (
            <div className="text-center py-10">
              <ClipboardCheck className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg text-muted-foreground">
                Please select an activity.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

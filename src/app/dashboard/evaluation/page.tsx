
"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardFooter, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { getMockStudents, mockProjects, getStudentActivityStatus } from '@/data/mock';
import { ClipboardCheck, CheckCircle, Clock, Edit, FileDown, Filter, UserCheck, Folder, Activity as ActivityIcon } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import jsPDF from "jspdf";
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import Image from 'next/image';
import { Label } from '@/components/ui/label';
import { useFilters } from '@/contexts/FilterContext';

export default function EvaluationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [filter, setFilter] = useState('All');
  const { user, role } = useAuth();
  const { academicYear, session, semester, filtersSet } = useFilters();
  
  const [userProjects, setUserProjects] = useState(mockProjects.filter(p => p.adminId === user?.id));
  const [userStudents, setUserStudents] = useState(getMockStudents(user?.id));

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

    if (projectId && activityId) {
        const project = userProjects.find(p => p.id === projectId);
        if (project?.activities.some(a => a.id === activityId)) {
            setSelectedActivityId(activityId);
        } else {
            setSelectedActivityId(null);
        }
    } else {
        setSelectedActivityId(null);
    }
  }, [searchParams, userProjects]);

  if (role !== 'Admin' && role !== 'Faculty') {
    return <div className="p-4">Access Denied. Only Admins or Faculty can view this page.</div>;
  }
  
  const activitiesForSelectedProject = useMemo(() => {
    if (!selectedProjectId) return [];
    const project = userProjects.find(p => p.id === selectedProjectId);
    return project?.activities || [];
  }, [selectedProjectId, userProjects]);

  const studentProgressData = useMemo(() => {
    if (!selectedActivityId) return [];

    let studentsWithStatus = userStudents.map(student => {
      const statusRecord = getStudentActivityStatus(student.id, selectedActivityId);
      return {
        ...student,
        status: statusRecord?.status || 'Pending',
        score: statusRecord?.totalScore,
      };
    });
    
    if (filter !== 'All') {
        studentsWithStatus = studentsWithStatus.filter(s => s.status === filter);
    }

    return studentsWithStatus;
  }, [selectedActivityId, filter, userStudents]);

  const selectedProject = userProjects.find(p => p.id === selectedProjectId);
  const selectedActivity = activitiesForSelectedProject.find(a => a.id === selectedActivityId);
  
  const handleProjectSelection = (projectId: string) => {
      router.push(`/dashboard/evaluation?projectId=${projectId}`);
  };

  const handleActivitySelection = (activityId: string) => {
      if (!selectedProjectId) return;
      router.push(`/dashboard/evaluation?projectId=${selectedProjectId}&activityId=${activityId}`);
  };

  const handleExport = (format: 'Excel' | 'PDF') => {
      if (!selectedProject || !selectedActivity || studentProgressData.length === 0) {
        toast({
            title: "Cannot Export",
            description: "There is no data to export. Please select a project and activity with student data.",
            variant: "destructive"
        });
        return;
      }

      if (format === 'PDF') {
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text(`Student Evaluation Report`, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Project: ${selectedProject.title}`, 14, 30);
        doc.text(`Activity: ${selectedActivity.name}`, 14, 36);

        const tableColumns = ["Sl. No.", "Roll No.", "Student Name", "Score", "Status"];
        const tableRows = studentProgressData.map((student, index) => [
            index + 1,
            student.rollNo,
            student.name,
            student.score !== undefined ? `${student.score}%` : 'N/A',
            student.status,
        ]);

        autoTable(doc, {
            head: [tableColumns],
            body: tableRows,
            startY: 40,
        });

        doc.save(`evaluation_${selectedProject.title.replace(/\s+/g, '_')}_${selectedActivity.name.replace(/\s+/g, '_')}.pdf`);
        
        toast({
            title: "PDF Exported",
            description: "The evaluation report has been downloaded."
        });

      } else if (format === 'Excel') {
        const dataToExport = studentProgressData.map((student, index) => ({
            'Sl. No.': index + 1,
            'Roll No.': student.rollNo,
            'Student Name': student.name,
            'Score (%)': student.score !== undefined ? student.score : 'N/A',
            'Status': student.status,
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Evaluations");

        worksheet['!cols'] = [
            { wch: 8 }, 
            { wch: 15 },
            { wch: 30 },
            { wch: 10 },
            { wch: 15 },
        ];

        XLSX.writeFile(workbook, `evaluation_${selectedProject.title.replace(/\s+/g, '_')}_${selectedActivity.name.replace(/\s+/g, '_')}.xlsx`);

        toast({
            title: "Excel Exported",
            description: "The evaluation report has been downloaded."
        });
      }
  }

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
                 <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="project-select" className="flex items-center text-sm font-medium">
                        <Folder className="mr-2 h-4 w-4" /> Select Project
                      </Label>
                      <Select onValueChange={handleProjectSelection} value={selectedProjectId || ""} disabled={!filtersSet}>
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
                    
                    <div className="space-y-2">
                      <Label htmlFor="activity-select" className="flex items-center text-sm font-medium">
                        <ActivityIcon className="mr-2 h-4 w-4" /> Select Activity
                      </Label>
                      <Select onValueChange={handleActivitySelection} value={selectedActivityId || ""} disabled={!selectedProjectId}>
                        <SelectTrigger id="activity-select" className="w-full bg-background">
                          <SelectValue placeholder={!selectedProjectId ? "Select a project first" : "Choose an activity..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {activitiesForSelectedProject.map(activity => (
                            <SelectItem key={activity.id} value={activity.id}>
                              {activity.name}
                            </SelectItem>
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
          ) : selectedActivityId && selectedActivity && selectedProject ? (
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">Student List for: <span className="text-primary">{selectedActivity.name}</span></h3>
                    <p className="text-sm text-muted-foreground">Project: {selectedProject.title}</p>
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
                      <TableHead className="text-center">Score</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentProgressData.length > 0 ? (
                      studentProgressData.map((student, index) => (
                        <TableRow key={student.id}>
                          <TableCell className="text-center">{index + 1}</TableCell>
                          <TableCell>{student.rollNo}</TableCell>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell className="text-center font-semibold">
                            {student.score !== undefined ? `${student.score}%` : 'N/A'}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge 
                                variant={student.status === 'Completed' ? 'default' : (student.status === 'In Progress' ? 'secondary' : 'outline')} 
                                className="capitalize"
                            >
                              {student.status === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                              {student.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Button asChild size="sm" style={{ backgroundColor: '#ff751f', color: 'white' }}>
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
                          No students found for the selected filter.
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
                {selectedProjectId ? "Please select an activity to continue." : "Please select a project to begin."}
              </p>
            </div>
          )}
        </CardContent>
         {selectedActivityId && filtersSet && (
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

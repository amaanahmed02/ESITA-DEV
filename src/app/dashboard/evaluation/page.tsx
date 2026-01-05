
"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardFooter, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getMockStudents, mockProjects, getStudentEvaluation } from '@/data/mock';
import { ClipboardCheck, CheckCircle, Clock, Edit, FileDown, UserCheck, Folder, Activity as ActivityIcon } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import type { Activity } from '@/types';

export default function EvaluationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(searchParams.get('projectId'));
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
    setSelectedProjectId(projectId);
  }, [searchParams]);

  if (role !== 'Admin' && role !== 'Faculty') {
    return <div className="p-4">Access Denied. Only Admins or Faculty can view this page.</div>;
  }
  
  const handleProjectSelection = (projectId: string) => {
      router.push(`/dashboard/evaluation?projectId=${projectId}`);
  };

  const selectedProject = useMemo(() => {
      if (!selectedProjectId) return null;
      return userProjects.find(p => p.id === selectedProjectId) || null;
  }, [selectedProjectId, userProjects]);

  const projectActivities = useMemo(() => {
      if (!selectedProject) return [];
      return selectedProject.activities;
  }, [selectedProject]);
  
  const cumulativeMarkSheet = useMemo(() => {
    if (!selectedProject || !userStudents.length || !projectActivities.length) return [];
    
    return userStudents.map(student => {
      let cumulativeScore = 0;
      const activityScores: Record<string, number | undefined> = {};

      projectActivities.forEach(activity => {
        const evaluation = getStudentEvaluation(student.id, activity.id);
        const score = evaluation?.totalScore;
        activityScores[activity.id] = score;

        if (score !== undefined && activity.weightage > 0) {
          cumulativeScore += (score / 100) * activity.weightage;
        }
      });

      return {
        studentId: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        activityScores,
        cumulativeScore: parseFloat(cumulativeScore.toFixed(2)),
      };
    });
  }, [selectedProject, userStudents, projectActivities]);

  const handleExport = (format: 'Excel' | 'PDF') => {
      if (!selectedProject || cumulativeMarkSheet.length === 0) {
        toast({
            title: "Cannot Export",
            description: "There is no data to export. Please select a project with activities and student data.",
            variant: "destructive"
        });
        return;
      }
      
      const activityNames = projectActivities.map(a => a.name);
      const headers = ["Sl. No.", "Roll No.", "Student Name", ...activityNames, "Cumulative Score (%)"];

      if (format === 'PDF') {
        const doc = new jsPDF({ orientation: 'landscape' });

        doc.setFontSize(18);
        doc.text(`Project Evaluation Mark Sheet`, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Project: ${selectedProject.title}`, 14, 30);

        const tableRows = cumulativeMarkSheet.map((row, index) => [
            index + 1,
            row.rollNo,
            row.studentName,
            ...projectActivities.map(a => row.activityScores[a.id]?.toFixed(2) ?? 'N/A'),
            row.cumulativeScore.toFixed(2),
        ]);

        autoTable(doc, {
            head: [headers],
            body: tableRows,
            startY: 40,
        });

        doc.save(`mark_sheet_${selectedProject.title.replace(/\s+/g, '_')}.pdf`);
        
        toast({ title: "PDF Exported", description: "The mark sheet has been downloaded." });

      } else if (format === 'Excel') {
        const dataToExport = cumulativeMarkSheet.map((row, index) => {
            const excelRow: Record<string, any> = {
                'Sl. No.': index + 1,
                'Roll No.': row.rollNo,
                'Student Name': row.studentName,
            };
            projectActivities.forEach(activity => {
                excelRow[activity.name] = row.activityScores[activity.id]?.toFixed(2) ?? 'N/A';
            });
            excelRow['Cumulative Score (%)'] = row.cumulativeScore.toFixed(2);
            return excelRow;
        });

        const worksheet = XLSX.utils.json_to_sheet(dataToExport, { header: headers });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Mark Sheet");
        
        const colWidths = headers.map(h => ({ wch: h.length > 20 ? h.length : 20 }));
        worksheet['!cols'] = [{wch: 8}, {wch: 15}, {wch: 30}, ...colWidths.slice(3)];
        
        XLSX.writeFile(workbook, `mark_sheet_${selectedProject.title.replace(/\s+/g, '_')}.xlsx`);

        toast({ title: "Excel Exported", description: "The mark sheet has been downloaded." });
      }
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader className="bg-accent/50 p-6">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-2">
                <CardTitle className="text-2xl font-bold text-accent-foreground flex items-center">
                    <UserCheck className="mr-3 h-6 w-6" /> Project Mark Sheet
                </CardTitle>
                <CardDescription className="text-accent-foreground/80">
                    Select a project to view the cumulative mark sheet for all students and activities.
                </CardDescription>
                 <div className="pt-4">
                    <div className="space-y-2 max-w-md">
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
          ) : selectedProject ? (
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">Mark Sheet for: <span className="text-primary">{selectedProject.title}</span></h3>
                  </div>
              </div>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px] text-center sticky left-0 bg-background z-10">Sl. No.</TableHead>
                      <TableHead className="sticky left-[80px] bg-background z-10">Roll No.</TableHead>
                      <TableHead className="sticky left-[230px] bg-background z-10 min-w-[200px]">Student Name</TableHead>
                      {projectActivities.map(activity => (
                        <TableHead key={activity.id} className="text-center min-w-[150px]">
                            {activity.name}
                            <span className="text-xs font-normal text-muted-foreground block">({activity.weightage}%)</span>
                        </TableHead>
                      ))}
                      <TableHead className="text-center font-bold text-primary min-w-[150px] sticky right-0 bg-background z-10">Cumulative Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cumulativeMarkSheet.length > 0 ? (
                      cumulativeMarkSheet.map((row, index) => (
                        <TableRow key={row.studentId}>
                          <TableCell className="text-center sticky left-0 bg-card z-10">{index + 1}</TableCell>
                          <TableCell className="sticky left-[80px] bg-card z-10">{row.rollNo}</TableCell>
                          <TableCell className="font-medium sticky left-[230px] bg-card z-10">{row.studentName}</TableCell>
                          {projectActivities.map(activity => {
                              const score = row.activityScores[activity.id];
                              return (
                                <TableCell key={activity.id} className="text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        {score !== undefined ? `${score.toFixed(2)}%` : <span className="text-muted-foreground">-</span>}
                                        <Button asChild size="icon" variant="ghost" className="h-7 w-7">
                                          <Link href={`/dashboard/evaluation/${activity.id}/${row.studentId}`}>
                                            <Edit className="h-4 w-4 text-muted-foreground" />
                                          </Link>
                                        </Button>
                                    </div>
                                </TableCell>
                              )
                          })}
                           <TableCell className="text-center font-bold text-primary sticky right-0 bg-card z-10">{row.cumulativeScore.toFixed(2)}%</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3 + projectActivities.length + 1} className="text-center h-24">
                          No students found for the selected academic session.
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
                Please select a project to view the mark sheet.
              </p>
            </div>
          )}
        </CardContent>
         {selectedProject && filtersSet && (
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

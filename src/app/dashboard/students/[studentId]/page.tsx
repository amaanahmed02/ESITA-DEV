
"use client";

import React, { useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getStudentById, getStudentEvaluation, mockProjects } from '@/data/mock';
import type { Student } from '@/types';
import { evaluationLevels } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ListChecks, FileDown, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

const StackedCriteriaChart = dynamic(() => import('@/components/charts/StackedCriteriaChart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[450px] w-full" />,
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
  const { toast } = useToast();
  const chartRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = React.useState(false);

  const student: Student | undefined = getStudentById(studentId);

  useEffect(() => {
    if (role === 'Student' && user?.id !== student?.userId) {
      router.replace('/dashboard');
    }
  }, [role, user, student, router]);

  const evaluatedActivitiesData = useMemo(() => {
    if (!studentId) return [];

    return mockProjects.flatMap(project =>
      project.allActivities.map(activity => {
        const evaluation = getStudentEvaluation(studentId, activity.id);
        if (!evaluation || evaluation.totalScore === undefined || activity.criteria.length === 0) {
          return null;
        }

        const criteriaScores = activity.criteria.map(criterion => {
          const critEval = evaluation.criteriaEvaluations.find(ce => ce.criteriaId === criterion.id);
          let achieved = 0;
          if (critEval && MAX_SCORE_PER_CRITERIA > 0) {
            // 'achieved' is the actual percentage contribution to the final score
            achieved = parseFloat(((critEval.score / MAX_SCORE_PER_CRITERIA) * criterion.weightage).toFixed(2));
          }
          // 'performance' is how well they did on that criterion (0-100 scale)
          const performance = criterion.weightage > 0 ? (achieved / criterion.weightage) * 100 : 0;
          
          return {
            name: criterion.text,
            weightage: criterion.weightage,
            achieved: achieved,
            performance: performance,
            yOffset: 0, // Placeholder, will be calculated later
          };
        });

        // Determine highest and lowest performing criteria
        let highestPerf = -1;
        let lowestPerf = 101;
        criteriaScores.forEach(c => {
            if(c.performance > highestPerf) highestPerf = c.performance;
            if(c.performance < lowestPerf) lowestPerf = c.performance;
        });

        // Avoid highlighting if all performances are the same or if there's only one criterion
        const allSame = criteriaScores.length <= 1 || criteriaScores.every(c => c.performance === (criteriaScores[0]?.performance || 0));

        return {
          name: activity.name,
          totalAchieved: evaluation.totalScore,
          maxPossible: 100, // Always 100%
          overallComment: evaluation.overallComment,
          criteria: criteriaScores.map(c => ({
              ...c,
              isHighest: !allSame && c.performance === highestPerf,
              isLowest: !allSame && c.performance === lowestPerf,
          })),
        };
      }).filter(item => item !== null)
    ) as { name: string, totalAchieved: number, maxPossible: number, overallComment?: string, criteria: any[] }[];
  }, [studentId]);

  const handleExportPdf = async () => {
    if (!student || evaluatedActivitiesData.length === 0) {
      toast({
        title: "Cannot Export PDF",
        description: "No evaluation data is available for this student.",
        variant: "destructive",
      });
      return;
    }
    
    setIsExporting(true);

    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text("Student Performance Report", 14, 22);
    
    // Student Info
    doc.setFontSize(12);
    doc.text(`Student: ${student.name}`, 14, 32);
    doc.text(`Roll No: ${student.rollNo}`, 14, 38);

    let yPos = 50;

    // Add chart if it exists
    if (chartRef.current) {
        try {
            const canvas = await html2canvas(chartRef.current, {
                scale: 2, // Higher scale for better quality
                backgroundColor: null, // Use transparent background
            });
            const imgData = canvas.toDataURL('image/png');
            const imgProps = doc.getImageProperties(imgData);
            const pdfWidth = doc.internal.pageSize.getWidth();
            const pdfHeight = doc.internal.pageSize.getHeight();
            const imgWidth = pdfWidth - 28; // with margins
            const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

            if (yPos + imgHeight > pdfHeight - 20) {
                doc.addPage();
                yPos = 20;
            }

            doc.addImage(imgData, 'PNG', 14, yPos, imgWidth, imgHeight);
            yPos += imgHeight + 10;

        } catch (error) {
            console.error("Error generating chart image:", error);
            toast({
                title: "Chart Export Failed",
                description: "Could not include the chart in the PDF.",
                variant: "destructive",
            });
        }
    }


    evaluatedActivitiesData.forEach((activity) => {
        // Check for page overflow before adding new content
        if (yPos > 250) {
            doc.addPage();
            yPos = 20;
        }

        // Activity Title and Score
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(activity.name, 14, yPos);
        yPos += 7;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.text(`Total Score: ${activity.totalAchieved.toFixed(2)}%`, 14, yPos);
        yPos += 5;

        // Activity Criteria Table
        const tableColumn = ["Criterion", "Weightage (%)", "Achieved Score (%)"];
        const tableRows: (string | number)[][] = activity.criteria.map(crit => [
            crit.name,
            `${crit.weightage.toFixed(2)}%`,
            `${crit.achieved.toFixed(2)}%`
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: yPos,
            theme: 'grid',
            headStyles: { fillColor: [22, 163, 74] }
        });
        
        yPos = (doc as any).lastAutoTable.finalY + 15;

        // Overall Comment
        if (activity.overallComment) {
             if (yPos > 260) {
                doc.addPage();
                yPos = 20;
            }
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text("Overall Comments:", 14, yPos);
            yPos += 7;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            const splitComments = doc.splitTextToSize(activity.overallComment, 180);
            doc.text(splitComments, 14, yPos);
            yPos += splitComments.length * 5 + 10;
        }
    });

    doc.save(`PerformanceReport_${student.name.replace(/\s+/g, '_')}.pdf`);
    toast({
        title: "PDF Exported",
        description: `Performance report for ${student.name} has been downloaded.`,
    });
    setIsExporting(false);
  };

  if (role && role !== 'Admin' && role !== 'Faculty' && user?.id !== student?.userId) {
      if (typeof window !== 'undefined') router.replace('/dashboard');
      return <div className="p-4">Access Denied. You can only view your own profile.</div>;
  }
  
  if (!student) {
    return <div className="p-4 text-center">Student not found.</div>;
  }
  
  const activitiesForChart = evaluatedActivitiesData.filter(d => d.criteria.length > 0);

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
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
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl font-headline">
            <ListChecks className="mr-3 h-6 w-6 text-primary" />
            Detailed Performance Breakdown
          </CardTitle>
          <CardDescription>A detailed breakdown of performance across all evaluated activities. Each bar is divided by criteria, showing achieved score within the maximum possible weightage.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {activitiesForChart.length > 0 ? (
            <>
              <div ref={chartRef}>
                <StackedCriteriaChart data={activitiesForChart} />
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Overall Comments</h3>
                {activitiesForChart.filter(a => a.overallComment).length > 0 ? (
                  activitiesForChart.map(activity => activity.overallComment ? (
                     <div key={activity.name} className="p-3 border rounded-md bg-muted/50">
                        <h4 className="font-semibold text-primary">{activity.name}</h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{activity.overallComment}</p>
                    </div>
                  ) : null)
                ) : (
                  <p className="text-sm text-muted-foreground">No overall comments were provided for these activities.</p>
                )}
              </div>
            </>
          ) : (
            <p className="text-muted-foreground text-center py-8">No evaluated activities with detailed criteria available yet.</p>
          )}
        </CardContent>
         <CardFooter className="flex justify-end border-t pt-6">
            <Button onClick={handleExportPdf} disabled={isExporting}>
                 {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileDown className="mr-2 h-4 w-4" />}
                 {isExporting ? 'Exporting...' : 'Export as PDF'}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

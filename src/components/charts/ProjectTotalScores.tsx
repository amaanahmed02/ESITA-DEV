

"use client";
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, ArrowUpDown, BarChart2 } from 'lucide-react';
import type { Activity } from '@/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';


interface StudentScoreData {
    studentId: string;
    rollNo: string;
    name: string;
    activityScores: {
        activityId: string;
        rawScore: number | null;
        weightedScore: number | null;
    }[];
    totalProjectScore: number;
}

interface ProjectTotalScoresProps {
    data: {
        activities: Activity[];
        studentData: StudentScoreData[];
    };
    onViewActivityDetails: (activityId: string, activityName: string) => void;
}

type SortDirection = 'asc' | 'desc' | null;

const ProjectTotalScores: React.FC<ProjectTotalScoresProps> = ({ data, onViewActivityDetails }) => {
    const [sortDirection, setSortDirection] = useState<SortDirection>(null);
    
    if (!data || !data.activities || !data.studentData) return null;

    const { activities, studentData: initialStudentData } = data;

    const sortedStudentData = useMemo(() => {
        if (!sortDirection) {
            return initialStudentData;
        }
        return [...initialStudentData].sort((a, b) => {
            if (sortDirection === 'asc') {
                return a.totalProjectScore - b.totalProjectScore;
            } else {
                return b.totalProjectScore - a.totalProjectScore;
            }
        });
    }, [initialStudentData, sortDirection]);

    const handleSort = () => {
        if (sortDirection === null) {
            setSortDirection('desc');
        } else if (sortDirection === 'desc') {
            setSortDirection('asc');
        } else {
            setSortDirection(null);
        }
    };


    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="flex items-center text-lg font-semibold">
                    <Calculator className="mr-2 h-5 w-5 text-primary" />
                    Project Total Scores
                </CardTitle>
                <CardDescription>
                    A detailed breakdown of scores for each student across all project activities. Click the "PROJECT TOTAL" header to sort.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Roll No</TableHead>
                                <TableHead>Name</TableHead>
                                {activities.map(activity => (
                                    <React.Fragment key={activity.id}>
                                        <TableHead className="text-center">
                                            <div className="flex flex-col items-center justify-center gap-1">
                                                <span>{activity.name}</span>
                                                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onViewActivityDetails(activity.id, activity.name)}>
                                                    <BarChart2 className="mr-1 h-3 w-3" />
                                                    Details
                                                </Button>
                                            </div>
                                        </TableHead>
                                    </React.Fragment>
                                ))}
                                <TableHead className="text-center">
                                     <Button variant="ghost" onClick={handleSort} className="font-bold w-full">
                                        PROJECT TOTAL (/100)
                                        <ArrowUpDown className={cn("ml-2 h-4 w-4", sortDirection === null && "text-muted-foreground")} />
                                    </Button>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedStudentData.map(student => (
                                <TableRow key={student.studentId}>
                                    <TableCell>{student.rollNo}</TableCell>
                                    <TableCell className="font-medium">{student.name}</TableCell>
                                    {activities.map(activity => {
                                        const score = student.activityScores.find(s => s.activityId === activity.id);
                                        return (
                                            <React.Fragment key={`${student.studentId}-${activity.id}`}>
                                                <TableCell className="text-center">
                                                    {score?.weightedScore !== null && score?.weightedScore !== undefined ? `${score.weightedScore.toFixed(2)} / ${activity.weightage}` : 'N/A'}
                                                </TableCell>
                                            </React.Fragment>
                                        );
                                    })}
                                    <TableCell className="text-center font-bold text-primary">
                                        {student.totalProjectScore.toFixed(2)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
};

export default ProjectTotalScores;

    
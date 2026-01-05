

"use client";
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator } from 'lucide-react';
import type { Activity } from '@/types';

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
}

const ProjectTotalScores: React.FC<ProjectTotalScoresProps> = ({ data }) => {
    if (!data || !data.activities || !data.studentData) return null;

    const { activities, studentData } = data;

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="flex items-center text-lg font-semibold">
                    <Calculator className="mr-2 h-5 w-5 text-primary" />
                    Project Total Scores
                </CardTitle>
                <CardDescription>
                    A detailed breakdown of scores for each student across all project activities.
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
                                        <TableHead className="text-center">{activity.name} (/100)</TableHead>
                                        <TableHead className="text-center">{activity.name} (Weighted score)</TableHead>
                                    </React.Fragment>
                                ))}
                                <TableHead className="text-center font-bold">PROJECT TOTAL (/100)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {studentData.map(student => (
                                <TableRow key={student.studentId}>
                                    <TableCell>{student.rollNo}</TableCell>
                                    <TableCell className="font-medium">{student.name}</TableCell>
                                    {activities.map(activity => {
                                        const score = student.activityScores.find(s => s.activityId === activity.id);
                                        return (
                                            <React.Fragment key={`${student.studentId}-${activity.id}`}>
                                                <TableCell className="text-center">
                                                    {score?.rawScore !== null && score?.rawScore !== undefined ? score.rawScore.toFixed(2) : 'N/A'}
                                                </TableCell>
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
    

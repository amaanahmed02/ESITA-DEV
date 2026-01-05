
"use client";
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator } from 'lucide-react';

interface ActivityScore {
    activityName: string;
    averageScore: number;
    weightage: number;
    weightedScore: number;
}

interface ProjectTotalScoresProps {
    data: {
        activityScores: ActivityScore[];
        totalProjectScore: number;
    };
}

const ProjectTotalScores: React.FC<ProjectTotalScoresProps> = ({ data }) => {
    if (!data) return null;

    const { activityScores, totalProjectScore } = data;

    return (
        <Card className="mb-6 border-dashed shadow-sm">
            <CardHeader>
                <CardTitle className="flex items-center text-lg font-semibold">
                    <Calculator className="mr-2 h-5 w-5 text-primary" />
                    Project Total
                </CardTitle>
                <CardDescription>
                    Aggregated scores for all activities in this project.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Activity</TableHead>
                            <TableHead className="text-center">Avg. Score (/100)</TableHead>
                            <TableHead className="text-center">Weighted Score</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {activityScores.map(activity => (
                            <TableRow key={activity.activityName}>
                                <TableCell className="font-medium">{activity.activityName}</TableCell>
                                <TableCell className="text-center">{activity.averageScore.toFixed(2)}</TableCell>
                                <TableCell className="text-center">{activity.weightedScore.toFixed(2)} / {activity.weightage}</TableCell>
                            </TableRow>
                        ))}
                        <TableRow className="bg-muted/50 font-bold">
                            <TableCell colSpan={2} className="text-right">Total Project Score</TableCell>
                            <TableCell className="text-center">{totalProjectScore.toFixed(2)} / 100</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

export default ProjectTotalScores;

    

"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getProjectById, getActivityById } from '@/data/mock';
import type { Activity } from '@/types';
import { evaluationLevels, bloomsLevels } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Circle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ManageRubricPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const activityId = params.activityId as string;
  const { role } = useAuth();
  const router = useRouter();

  const [activity, setActivity] = useState<Activity | undefined>(undefined);
  const [projectTitle, setProjectTitle] = useState<string>('');

  useEffect(() => {
    if (role && role !== 'Admin' && role !== 'Faculty') {
      router.replace(`/dashboard/projects/${projectId}`);
    }
  }, [role, router, projectId]);
  
  useEffect(() => {
    const proj = getProjectById(projectId);
    if (proj) {
      setProjectTitle(proj.title);
      const act = getActivityById(activityId);
      setActivity(act);
    }
  }, [projectId, activityId]);

  if (!activity) {
    return <div className="p-4 text-center">Activity not found or loading...</div>;
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline text-primary">Evaluation Rubric: {activity.name}</CardTitle>
          <CardDescription>For project: {projectTitle}. This is the standardized rubric for the activity.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table className="min-w-[1200px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px] align-middle text-center">Sl.No.</TableHead>
                  <TableHead className="min-w-[300px] align-middle border-l">Criteria</TableHead>
                  <TableHead className="w-[250px] align-middle border-l">Bloom's Level</TableHead>
                  <TableHead className="w-[100px] text-center align-middle border-l">Weightage</TableHead>
                  {evaluationLevels.map(level => (
                    <TableHead key={level.id} className="min-w-[250px] border-l p-3 align-top">
                      <p className="font-bold text-foreground">{level.name}</p>
                      <p className="font-normal text-xs text-muted-foreground mt-1">{level.description}</p>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {activity.criteria.length > 0 ? (
                  activity.criteria.map((criterion, index) => {
                    const bloom = bloomsLevels.find(b => b.name === criterion.bloomsLevel);
                    return (
                      <TableRow key={criterion.id}>
                        <TableCell className="align-middle text-center">{index + 1}</TableCell>
                        <TableCell className="font-medium align-top border-l p-3">
                          <p className="font-semibold text-primary">{criterion.text}</p>
                          {criterion.subText && (
                              <ul className="mt-2 space-y-1.5">
                                {criterion.subText.split('\n').filter(line => line.trim() !== '').map((line, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                        <Circle className="h-2 w-2 mt-[5px] flex-shrink-0 fill-current text-muted-foreground" />
                                        <span className="text-xs text-muted-foreground">{line.replace(/^-/, '').trim()}</span>
                                    </li>
                                ))}
                              </ul>
                          )}
                        </TableCell>
                        <TableCell className="align-middle border-l p-3">
                           {bloom && (
                              <div>
                                  <Badge variant="secondary" className="whitespace-nowrap mb-1">
                                      {bloom.name}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground">{bloom.description}</p>
                              </div>
                           )}
                        </TableCell>
                        <TableCell className="text-center align-middle border-l">{criterion.weightage}%</TableCell>
                         {evaluationLevels.map(level => (
                          <TableCell key={level.id} className="border-l align-top text-xs p-3">
                             {criterion.levelDescriptions[level.id] || ''}
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={4 + evaluationLevels.length} className="text-center h-24">
                      No criteria have been defined for this activity yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    

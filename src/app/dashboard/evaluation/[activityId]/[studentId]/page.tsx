
"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getActivityById, getStudentById, getStudentEvaluation, saveStudentEvaluation, getStudentActivityStatus, mockProjects } from '@/data/mock';
import type { Activity, Student, StudentEvaluation, CriteriaEvaluation, EvaluationLevelId, ActivityStatus } from '@/types';
import { evaluationLevels } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Save, UserCircle, Calculator, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const MAX_SCORE_PER_CRITERIA = Math.max(...evaluationLevels.map(l => l.score));

export default function StudentEvaluationPage() {
  const params = useParams();
  const router = useRouter();
  const { user, role } = useAuth();
  const { toast } = useToast();

  const activityId = params.activityId as string;
  const studentId = params.studentId as string;

  const [activity, setActivity] = useState<Activity | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [evaluation, setEvaluation] = useState<Partial<StudentEvaluation>>({});
  const [status, setStatus] = useState<ActivityStatus['status']>('In Progress');

  useEffect(() => {
    setActivity(getActivityById(activityId) || null);
    setStudent(getStudentById(studentId) || null);
    const existingEval = getStudentEvaluation(studentId, activityId);
    if (existingEval) {
      setEvaluation(JSON.parse(JSON.stringify(existingEval))); // deep copy
    } else {
      setEvaluation({
        studentId,
        activityId,
        criteriaEvaluations: [],
        overallComment: '',
        totalScore: 0,
      });
    }

    const existingStatus = getStudentActivityStatus(studentId, activityId);
    if (existingStatus) {
        setStatus(existingStatus.status);
    }
  }, [activityId, studentId]);

  const totalScore = useMemo(() => {
    if (!activity || !evaluation.criteriaEvaluations) return 0;
    
    // The calculation only runs if all criteria have been evaluated
    if (evaluation.criteriaEvaluations.length < activity.criteria.length) {
        return 0;
    }

    const calculatedScore = activity.criteria.reduce((total, criterion) => {
        const critEval = evaluation.criteriaEvaluations?.find(ce => ce.criteriaId === criterion.id);
        if (critEval && MAX_SCORE_PER_CRITERIA > 0) {
            // Normalize the score (0-5) to a value out of 1, then multiply by weightage
            const weightedScore = (critEval.score / MAX_SCORE_PER_CRITERIA) * criterion.weightage;
            return total + weightedScore;
        }
        return total;
    }, 0);
    
    return parseFloat(calculatedScore.toFixed(2));
  }, [activity, evaluation.criteriaEvaluations]);

  useEffect(() => {
    // This effect ensures the totalScore in the state is always in sync with the calculated one.
    setEvaluation(prev => ({...prev, totalScore: totalScore }));
  }, [totalScore]);

  if (role !== 'Admin' && role !== 'Faculty') {
    if (typeof window !== 'undefined') router.replace('/dashboard');
    return <div className="p-4">Access Denied.</div>;
  }

  if (!activity || !student) {
    return <div className="p-4">Loading evaluation details...</div>;
  }
  
  const handleEvaluationChange = (criteriaId: string, levelId: EvaluationLevelId) => {
    const level = evaluationLevels.find(l => l.id === levelId);
    if (!level) return;

    const newCriteriaEvals = [...(evaluation.criteriaEvaluations || [])];
    const existingCritIndex = newCriteriaEvals.findIndex(ce => ce.criteriaId === criteriaId);
    
    const newEval: CriteriaEvaluation = {
      criteriaId,
      evaluationLevelId: levelId,
      score: level.score
    };

    if (existingCritIndex > -1) {
      newCriteriaEvals[existingCritIndex] = newEval;
    } else {
      newCriteriaEvals.push(newEval);
    }
    
    setEvaluation(prev => ({ ...prev, criteriaEvaluations: newCriteriaEvals }));
  };

  const handleSave = () => {
    if (!evaluation.criteriaEvaluations || evaluation.criteriaEvaluations.length !== activity.criteria.length) {
        toast({
            title: "Incomplete Evaluation",
            description: "Please evaluate all criteria before saving.",
            variant: "destructive"
        });
        return;
    }
    
    saveStudentEvaluation({
        studentId: student.id,
        activityId: activity.id,
        criteriaEvaluations: evaluation.criteriaEvaluations,
        overallComment: evaluation.overallComment,
        totalScore: evaluation.totalScore, // Save the final calculated score
        evaluatorId: user?.id,
    }, status);

    toast({
        title: "Evaluation Saved",
        description: `Evaluation for ${student.name} has been saved successfully.`
    });
    
    const project = mockProjects.find(p => p.activities.some(a => a.id === activityId));
    const projectId = project ? project.id : null;

    if (projectId) {
      router.push(`/dashboard/evaluation?projectId=${projectId}&activityId=${activityId}`);
    } else {
      router.push(`/dashboard/evaluation?activityId=${activityId}`);
    }
  };
  
  const allCriteriaSelected = activity.criteria.length === evaluation.criteriaEvaluations?.length;

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl font-headline text-primary">Evaluating: {activity.name}</CardTitle>
              <CardDescription>Click on a cell in each row to assign a rating. The score will be calculated automatically.</CardDescription>
            </div>
            <div className="text-right p-3 rounded-lg border bg-muted min-w-[250px]">
                <div className="flex items-center gap-2 mb-2">
                    <UserCircle className="h-6 w-6 text-muted-foreground"/>
                    <div>
                        <p className="font-semibold">{student.name}</p>
                        <p className="text-sm text-muted-foreground">Roll No: {student.rollNo}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-primary font-bold">
                    <Calculator className="h-6 w-6" />
                    <div>
                       <p className="text-sm">Total Score:</p>
                       <p className="text-2xl">{allCriteriaSelected ? `${evaluation.totalScore}%` : 'N/A'}</p>
                    </div>
                </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[300px] align-middle border-r text-center">Criteria</TableHead>
                  {evaluationLevels.map(level => (
                    <TableHead key={level.id} className="min-w-[250px] border-l p-3 align-top">
                      <p className="font-bold text-foreground">{level.name}</p>
                      <p className="font-normal text-xs text-muted-foreground mt-1">{level.description}</p>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {activity.criteria.map(criterion => {
                    const selectedLevelId = evaluation.criteriaEvaluations?.find(ce => ce.criteriaId === criterion.id)?.evaluationLevelId;
                    return (
                        <TableRow key={criterion.id}>
                            <TableCell className="font-medium align-middle border-r">
                                <p className="font-semibold text-primary">{criterion.text}</p>
                                <p className="text-xs text-muted-foreground mt-1">({criterion.weightage}%)</p>
                                {criterion.subText && (
                                    <p className="text-xs text-muted-foreground mt-2 whitespace-pre-line">{criterion.subText}</p>
                                )}
                            </TableCell>
                            {evaluationLevels.map(level => (
                                <TableCell key={level.id} className="border-l align-top text-xs p-0">
                                   <button 
                                        onClick={() => handleEvaluationChange(criterion.id, level.id)} 
                                        className={cn(
                                            "w-full h-full p-3 text-left hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-ring focus:z-10 transition-all duration-150",
                                            selectedLevelId === level.id && "bg-primary/20 hover:bg-primary/30"
                                        )}
                                    >
                                        <div className="flex justify-between items-start h-full">
                                            <p>{criterion.levelDescriptions[level.id] || ''}</p>
                                            {selectedLevelId === level.id && <Check className="h-5 w-5 text-primary flex-shrink-0 ml-2"/>}
                                        </div>
                                   </button>
                                </TableCell>
                            ))}
                        </TableRow>
                    );
                })}
              </TableBody>
            </Table>
          </div>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <Label htmlFor="overallComment">Overall Comments</Label>
                <Textarea 
                    id="overallComment" 
                    placeholder="Provide summary feedback..." 
                    rows={5}
                    value={evaluation.overallComment || ''}
                    onChange={(e) => setEvaluation(prev => ({...prev, overallComment: e.target.value}))}
                />
             </div>
              <div className="space-y-2">
                <Label htmlFor="status">Activity Status for Student</Label>
                <Select value={status} onValueChange={(val) => setStatus(val as ActivityStatus['status'])}>
                    <SelectTrigger id="status"><SelectValue/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                </Select>
                 <p className="text-xs text-muted-foreground">Set the current status of this activity for this student. Saving the evaluation will update the status automatically.</p>
              </div>
          </div>

        </CardContent>
        <CardFooter className="flex justify-end">
            <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" /> Save Evaluation
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

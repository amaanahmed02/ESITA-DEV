
"use client";
import React, { useState, useEffect } from 'react';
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
import { ArrowLeft, Save, UserCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
      });
    }

    const existingStatus = getStudentActivityStatus(studentId, activityId);
    if (existingStatus) {
        setStatus(existingStatus.status);
    }
  }, [activityId, studentId]);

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
        evaluatorId: user?.id,
    }, status);

    toast({
        title: "Evaluation Saved",
        description: `Evaluation for ${student.name} has been saved successfully.`
    });
    
    // Find the project ID to redirect back to the correct student list
    const project = mockProjects.find(p => p.activities.some(a => a.id === activityId));
    const projectId = project ? project.id : null;

    if (projectId) {
      router.push(`/dashboard/evaluation?projectId=${projectId}&activityId=${activityId}`);
    } else {
      // Fallback if project is not found for some reason
      router.push(`/dashboard/evaluation?activityId=${activityId}`);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl font-headline text-primary">Evaluating: {activity.name}</CardTitle>
              <CardDescription>Fill out the rubric for the selected student.</CardDescription>
            </div>
            <div className="text-right p-3 rounded-lg border bg-muted">
                <div className="flex items-center gap-2">
                    <UserCircle className="h-6 w-6 text-muted-foreground"/>
                    <div>
                        <p className="font-semibold">{student.name}</p>
                        <p className="text-sm text-muted-foreground">Roll No: {student.rollNo}</p>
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
                  <TableHead>Criteria</TableHead>
                  {evaluationLevels.map(level => (
                    <TableHead key={level.id} className="text-center">{level.name}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {activity.criteria.map(criterion => (
                    <TableRow key={criterion.id}>
                        <TableCell className="font-medium w-[250px]">{criterion.text} <span className="text-muted-foreground text-xs">({criterion.weightage}%)</span></TableCell>
                        {evaluationLevels.map(level => (
                            <TableCell key={level.id} className="text-center">
                                <RadioGroup 
                                    onValueChange={(value) => handleEvaluationChange(criterion.id, value as EvaluationLevelId)}
                                    value={evaluation.criteriaEvaluations?.find(ce => ce.criteriaId === criterion.id)?.evaluationLevelId}
                                    className="inline-grid"
                                >
                                    <RadioGroupItem value={level.id} id={`${criterion.id}-${level.id}`} />
                                </RadioGroup>
                            </TableCell>
                        ))}
                    </TableRow>
                ))}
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
                 <p className="text-xs text-muted-foreground">Set the current status of this activity for this student. Saving the evaluation will mark it 'Completed'.</p>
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

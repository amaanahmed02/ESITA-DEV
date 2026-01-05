
"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getProjectById, updateProjectActivity, getActivityById } from '@/data/mock';
import type { Activity, Criteria } from '@/types';
import { evaluationLevels, bloomsLevels } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { PlusCircle, Trash2, Save, Lock, Unlock, Edit3, Circle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


interface CriteriaFormProps {
  onSubmit: (criteria: Criteria) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  existingCriteria?: Criteria | null;
  activity: Activity;
}

const CriteriaForm: React.FC<CriteriaFormProps> = ({ onSubmit, open, setOpen, existingCriteria, activity }) => {
  const [formData, setFormData] = useState<Criteria>({
    id: existingCriteria?.id || `c${Date.now()}`,
    text: existingCriteria?.text || '',
    subText: existingCriteria?.subText || '',
    weightage: existingCriteria?.weightage || 0,
    bloomsLevel: existingCriteria?.bloomsLevel || '',
    levelDescriptions: existingCriteria?.levelDescriptions || {},
  });
  const { toast } = useToast();

  useEffect(() => {
    if (existingCriteria) {
      setFormData(JSON.parse(JSON.stringify(existingCriteria)));
    } else {
      setFormData({
        id: `c${Date.now()}`, text: '', subText: '', weightage: 0, bloomsLevel: '', levelDescriptions: {},
      });
    }
  }, [existingCriteria, open]);

  const handleFieldChange = (field: keyof Omit<Criteria, 'levelDescriptions' | 'id' | 'bloomsLevel'>, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLevelDescChange = (levelId: (typeof evaluationLevels)[number]['id'], value: string) => {
    setFormData(prev => ({
      ...prev,
      levelDescriptions: {
        ...prev.levelDescriptions,
        [levelId]: value,
      },
    }));
  };
  
  const handleBloomsLevelChange = (value: string) => {
      setFormData(prev => ({ ...prev, bloomsLevel: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.text || formData.weightage === 0) {
      toast({ title: "Error", description: "Criterion text and weightage are required.", variant: "destructive" });
      return;
    }
    const numWeightage = Number(formData.weightage);
    if (isNaN(numWeightage) || numWeightage <= 0 || numWeightage > 100) {
      toast({ title: "Error", description: "Weightage must be a number between 1 and 100.", variant: "destructive" });
      return;
    }

    const currentTotal = activity.criteria
      .filter(c => c.id !== formData.id)
      .reduce((sum, crit) => sum + crit.weightage, 0);

    if (currentTotal + numWeightage > 100) {
        toast({ title: "Error", description: `Adding this weightage exceeds the total of 100%. Current total is ${currentTotal}%.`, variant: "destructive" });
        return;
    }
    
    onSubmit(formData);
    setOpen(false);
  };
  
  const selectedBlooms = bloomsLevels.find(b => b.name === formData.bloomsLevel);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[95vw] max-w-4xl h-auto md:h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 flex-shrink-0">
          <DialogTitle className={cn(existingCriteria && "text-primary")}>
            {existingCriteria ? 'Edit Criterion' : 'Add New Criterion'}
          </DialogTitle>
          <DialogDescription>{existingCriteria ? `Editing "${existingCriteria.text}"` : 'Define a new evaluation criterion for this activity.'}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-grow px-6">
            <form id="criteria-form" onSubmit={handleSubmit} className="space-y-4 py-4 pr-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="criteriaText">Criterion Text</Label>
                    <Input id="criteriaText" value={formData.text} onChange={(e) => handleFieldChange('text', e.target.value)} placeholder="e.g., Clarity of Presentation" className="bg-white dark:bg-gray-950" />
                  </div>
                   <div className="space-y-1">
                    <Label htmlFor="bloomsLevel">Bloom's Taxonomy Level</Label>
                     <Select onValueChange={handleBloomsLevelChange} value={formData.bloomsLevel}>
                       <SelectTrigger id="bloomsLevel" className="bg-white dark:bg-gray-950 h-auto min-h-10">
                         <SelectValue placeholder="Select a level...">
                           {selectedBlooms && (
                            <div className="flex flex-col items-start text-left">
                              <span className="font-semibold">{selectedBlooms.name}</span>
                              <span className="text-xs text-muted-foreground line-clamp-1">{selectedBlooms.description}</span>
                            </div>
                           )}
                           {!selectedBlooms && "Select a level..."}
                         </SelectValue>
                       </SelectTrigger>
                       <SelectContent>
                           {bloomsLevels.map(option => (
                               <SelectItem key={option.name} value={option.name}>
                                 <div className="flex flex-col">
                                    <span className="font-semibold">{option.name}</span>
                                    <span className="text-xs text-muted-foreground whitespace-normal">{option.description}</span>
                                 </div>
                                </SelectItem>
                           ))}
                       </SelectContent>
                    </Select>
                  </div>
                   <div className="space-y-1">
                    <Label htmlFor="criteriaWeightage">Weightage (%)</Label>
                    <Input id="criteriaWeightage" type="number" value={formData.weightage} onChange={(e) => handleFieldChange('weightage', Number(e.target.value))} placeholder="e.g., 20" className="bg-white dark:bg-gray-950" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="subText">Sub-Text (Bullet points, one per line)</Label>
                    <Textarea id="subText" value={formData.subText} onChange={(e) => handleFieldChange('subText', e.target.value)} placeholder="e.g., - Point one&#10;- Point two" rows={3} className="bg-white dark:bg-gray-950" />
                  </div>
                </div>

                <div className="space-y-2 pt-4">
                  <h3 className="font-semibold">Level Descriptions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {evaluationLevels.map(level => (
                      <div key={level.id} className="space-y-1">
                        <Label htmlFor={`level-${level.id}`}>{level.name}</Label>
                        <Textarea
                          id={`level-${level.id}`}
                          value={formData.levelDescriptions[level.id] || ''}
                          onChange={(e) => handleLevelDescChange(level.id, e.target.value)}
                          placeholder={level.description}
                          rows={3}
                          className="bg-white dark:bg-gray-950"
                        />
                      </div>
                    ))}
                  </div>
                </div>
            </form>
        </ScrollArea>
        <DialogFooter className="mt-auto p-6 pt-4 border-t flex-shrink-0">
          <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
          <Button type="submit" form="criteria-form">Save Criterion</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


export default function ManageRubricPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const activityId = params.activityId as string;
  const { role } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [activity, setActivity] = useState<Activity | null>(null);
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [isRubricLocked, setIsRubricLocked] = useState(false);

  useEffect(() => {
    if (role && role !== 'Admin' && role !== 'Faculty') {
      router.replace(`/dashboard/projects/${projectId}`);
    }
  }, [role, router, projectId]);
  
  useEffect(() => {
    const proj = getProjectById(projectId);
    const act = getActivityById(activityId);
    if (proj && act) {
        setProjectTitle(proj.title);
        setActivity(JSON.parse(JSON.stringify(act)));
    } else {
        setActivity(null);
    }
  }, [projectId, activityId]);

  const [isCriteriaFormOpen, setIsCriteriaFormOpen] = useState(false);
  const [editingCriteria, setEditingCriteria] = useState<Criteria | null>(null);
  const [criteriaToRemove, setCriteriaToRemove] = useState<Criteria | null>(null);
  
  const totalWeightage = activity?.criteria.reduce((sum, crit) => sum + crit.weightage, 0) || 0;

  const handleOpenAddForm = () => {
    setEditingCriteria(null);
    setIsCriteriaFormOpen(true);
  };
  
  const handleOpenEditForm = (criteria: Criteria) => {
    setEditingCriteria(criteria);
    setIsCriteriaFormOpen(true);
  };

  const handleFormSubmit = (criteriaData: Criteria) => {
    if (!activity) return;
    const existingIndex = activity.criteria.findIndex(c => c.id === criteriaData.id);

    let updatedCriteria: Criteria[];
    if (existingIndex > -1) {
      // Update existing
      updatedCriteria = [...activity.criteria];
      updatedCriteria[existingIndex] = criteriaData;
      toast({ title: "Success", description: "Criterion updated." });
    } else {
      // Add new
      updatedCriteria = [...activity.criteria, criteriaData];
      toast({ title: "Success", description: "Criterion added." });
    }
    setActivity(prev => prev ? { ...prev, criteria: updatedCriteria } : null);
  };
  
  const handleRemoveCriteria = (criteriaId: string) => {
    if (!activity) return;
    setActivity(prev => prev ? { ...prev, criteria: prev.criteria.filter(c => c.id !== criteriaId) } : null);
    setCriteriaToRemove(null);
    toast({ title: "Success", description: "Criterion removed." });
  };
  
  const handleSaveChanges = () => {
    if(activity){
      if (totalWeightage !== 100) {
        toast({ title: "Invalid Weightage", description: "Total weightage for all criteria must be exactly 100%.", variant: "destructive" });
        return;
      }
      updateProjectActivity(projectId, activity, 'update');
      toast({ title: "Changes Saved", description: "Rubric updated successfully." });
      router.push(`/dashboard/projects/${projectId}`);
    }
  };

  if (!activity) {
    return <div className="p-4 text-center">Activity not found or loading...</div>;
  }

  return (
    <div className="space-y-6">
       <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline text-primary">Manage Rubric: {activity.name}</CardTitle>
          <CardDescription>For project: {projectTitle}. Define criteria and evaluation standards for this activity.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div className="flex gap-2">
                <Button onClick={handleOpenAddForm} disabled={isRubricLocked}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Criterion
                </Button>
            </div>
            <div className="flex items-center space-x-2 self-start sm:self-center">
                <Checkbox id="lockRubric" checked={isRubricLocked} onCheckedChange={(checked) => setIsRubricLocked(Boolean(checked))} />
                <Label htmlFor="lockRubric" className="flex items-center">
                    {isRubricLocked ? <Lock className="mr-2 h-4 w-4" /> : <Unlock className="mr-2 h-4 w-4" />}
                    Lock Rubric
                </Label>
            </div>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <Table className="min-w-[1200px]">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px] align-middle text-left">Sl.No.</TableHead>
                        <TableHead className="sticky left-0 bg-card min-w-[300px] align-middle text-left border-l z-10">Criteria</TableHead>
                        <TableHead className="w-[250px] text-left align-middle border-l">Bloom's Level</TableHead>
                        <TableHead className="w-[150px] text-left align-middle border-l">Weightage</TableHead>
                        {evaluationLevels.map(level => (
                            <TableHead key={level.id} className="min-w-[250px] border-l p-3 align-top text-left">
                                <p className="font-bold text-foreground">{level.name}</p>
                                <p className="font-normal text-xs text-muted-foreground mt-1">{level.description}</p>
                            </TableHead>
                        ))}
                        {!isRubricLocked && <TableHead className="w-[150px] text-center align-middle border-l">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {activity.criteria.length > 0 ? (
                    activity.criteria.map((criterion, index) => {
                        const bloom = bloomsLevels.find(b => b.name === criterion.bloomsLevel);
                        return (
                        <TableRow key={criterion.id}>
                            <TableCell className="align-middle text-left">{index + 1}</TableCell>
                            <TableCell className="sticky left-0 bg-card font-medium align-top text-left border-l">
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
                            <TableCell className="text-left align-middle border-l">
                                <div className="font-semibold">{criterion.weightage}%</div>
                            </TableCell>
                            {evaluationLevels.map(level => (
                                <TableCell key={level.id} className="border-l align-top text-xs p-3">
                                    {criterion.levelDescriptions[level.id] || ''}
                                </TableCell>
                            ))}
                            {!isRubricLocked && (
                                <TableCell className="text-center align-middle border-l">
                                    <Button variant="ghost" size="icon" title="Edit Criterion" onClick={() => handleOpenEditForm(criterion)}>
                                        <Edit3 className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" title="Remove Criterion" onClick={() => setCriteriaToRemove(criterion)}>
                                        <Trash2 className="h-4 w-4" style={{ color: '#ff3131' }} />
                                    </Button>
                                </TableCell>
                            )}
                        </TableRow>
                    )})
                    ) : (
                    <TableRow>
                        <TableCell colSpan={4 + evaluationLevels.length + (isRubricLocked ? 0 : 1)} className="text-center h-24">
                        No criteria added yet.
                        </TableCell>
                    </TableRow>
                    )}
                </TableBody>
                <TableCaption>
                    Total Weightage: {totalWeightage}%. {totalWeightage !== 100 && <span className="text-destructive font-semibold"> (Should be 100%)</span>}
                </TableCaption>
            </Table>
          </div>
        </CardContent>
         <CardFooter className="mt-6 flex justify-end">
            <Button onClick={handleSaveChanges} disabled={isRubricLocked}>
                <Save className="mr-2 h-4 w-4" /> Save Changes & Exit
            </Button>
          </CardFooter>
      </Card>

      {isCriteriaFormOpen && activity && (
        <CriteriaForm 
            open={isCriteriaFormOpen} 
            setOpen={setIsCriteriaFormOpen} 
            onSubmit={handleFormSubmit}
            existingCriteria={editingCriteria}
            activity={activity}
        />
      )}
      
      {criteriaToRemove && (
        <Dialog open={!!criteriaToRemove} onOpenChange={() => setCriteriaToRemove(null)}>
          <DialogContent>
            <DialogHeader><DialogTitle>Confirm Removal</DialogTitle><DialogDescription>Are you sure you want to remove the criterion "{criteriaToRemove.text}"?</DialogDescription></DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCriteriaToRemove(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => handleRemoveCriteria(criteriaToRemove.id)}>Remove</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

    
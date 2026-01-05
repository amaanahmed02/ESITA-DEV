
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { PlusCircle, Trash2, Save, Lock, Unlock, Edit, Circle, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

// Represents the cell currently being edited
type EditingCell = {
  criteriaId: string;
  field: keyof Criteria | `level_${string}`;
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
  
  // State for in-line editing
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState<string | number>('');

  // State for dialogs
  const [isAddCriteriaFormOpen, setIsAddCriteriaFormOpen] = useState(false);
  const [criteriaToRemove, setCriteriaToRemove] = useState<Criteria | null>(null);
  
  const totalWeightage = activity?.criteria.reduce((sum, crit) => sum + Number(crit.weightage), 0) || 0;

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
        // Deep copy for safe local mutations before saving
        setActivity(JSON.parse(JSON.stringify(act)));
    } else {
        setActivity(null);
    }
  }, [projectId, activityId]);

  const handleOpenAddForm = () => {
    setIsAddCriteriaFormOpen(true);
  };
  
  const handleAddNewCriteria = (newCriteriaData: Omit<Criteria, 'id'>) => {
    if (!activity) return;
    
    const currentTotal = activity.criteria.reduce((sum, crit) => sum + Number(crit.weightage), 0);
    if(currentTotal + Number(newCriteriaData.weightage) > 100){
        toast({ title: "Warning", description: `Adding this weightage exceeds 100%.`, variant: "destructive" });
    }

    const newCriterion: Criteria = {
        id: `c${Date.now()}`,
        ...newCriteriaData,
    };

    setActivity(prev => prev ? { ...prev, criteria: [...prev.criteria, newCriterion] } : null);
    toast({ title: "Success", description: "New criterion added. Save changes to finalize." });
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

  const handleCellDoubleClick = (criteriaId: string, field: EditingCell['field'], currentValue: string | number) => {
    if (isRubricLocked) return;
    setEditingCell({ criteriaId, field });
    setEditValue(currentValue);
  };

  const handleUpdateCellValue = () => {
    if (!editingCell || !activity) return;

    const { criteriaId, field } = editingCell;
    const isLevelDescription = field.startsWith('level_');
    
    const newCriteria = activity.criteria.map(c => {
      if (c.id === criteriaId) {
        const updatedCriterion = { ...c };
        if (isLevelDescription) {
          const levelId = field.substring(6);
          updatedCriterion.levelDescriptions = { ...updatedCriterion.levelDescriptions, [levelId]: editValue as string };
        } else {
          // Handle weightage as a number
          const valueToSet = field === 'weightage' ? Number(editValue) : editValue;
          (updatedCriterion as any)[field] = valueToSet;
        }
        return updatedCriterion;
      }
      return c;
    });

    setActivity({ ...activity, criteria: newCriteria });
    setEditingCell(null);
    setEditValue('');
  };

  const handleSelectChange = (value: string) => {
      if (!editingCell || !activity) return;

      const { criteriaId, field } = editingCell;
      
      const newCriteria = activity.criteria.map(c => {
        if (c.id === criteriaId && field === 'bloomsLevel') {
          return { ...c, bloomsLevel: value };
        }
        return c;
      });

      setActivity({ ...activity, criteria: newCriteria });
      setEditingCell(null);
      setEditValue('');
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { // For textareas, Enter+Shift is newline
      e.preventDefault();
      handleUpdateCellValue();
    }
    if (e.key === 'Escape') {
      setEditingCell(null);
      setEditValue('');
    }
  };
  
  const renderCellContent = (criterion: Criteria, field: keyof Criteria | `level_${string}`) => {
    const cellIdentifier = { criteriaId: criterion.id, field };
    const isEditing = editingCell?.criteriaId === cellIdentifier.criteriaId && editingCell?.field === cellIdentifier.field;
    
    let displayValue: any;
    if (field.startsWith('level_')) {
        const levelId = field.substring(6);
        displayValue = criterion.levelDescriptions[levelId] || '';
    } else {
        displayValue = criterion[field as keyof Criteria] || '';
    }

    if(isEditing){
        if (field === 'weightage') {
            return <Input type="number" value={editValue} onChange={e => setEditValue(e.target.value)} onKeyDown={handleInputKeyDown} onBlur={handleUpdateCellValue} autoFocus className="h-8"/>
        }
        if (field === 'bloomsLevel') {
            return (
                 <Select value={editValue as string} onValueChange={handleSelectChange}>
                   <SelectTrigger onBlur={() => setEditingCell(null)} autoFocus className="h-8">
                     <SelectValue placeholder="Select..."/>
                   </SelectTrigger>
                   <SelectContent>
                       {bloomsLevels.map(option => ( <SelectItem key={option.name} value={option.name}>{option.name}</SelectItem> ))}
                   </SelectContent>
                </Select>
            )
        }
        return <Textarea value={editValue as string} onChange={e => setEditValue(e.target.value)} onKeyDown={handleInputKeyDown} onBlur={handleUpdateCellValue} autoFocus rows={4}/>
    }
    
    if(field === 'bloomsLevel' && displayValue) {
        const bloom = bloomsLevels.find(b => b.name === displayValue);
        return bloom ? <Badge variant="secondary">{bloom.name}</Badge> : null;
    }

    return (
      <div 
        onDoubleClick={() => handleCellDoubleClick(criterion.id, field, displayValue)} 
        className="w-full min-h-[4rem] p-2 whitespace-pre-wrap text-xs"
      >
        {field === 'weightage' ? `${displayValue}%` : displayValue}
      </div>
    )
  }

  if (!activity) {
    return <div className="p-4 text-center">Activity not found or loading...</div>;
  }

  return (
    <div className="space-y-6">
       <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline text-primary">Manage Rubric: {activity.name}</CardTitle>
          <CardDescription>For project: {projectTitle}. Double-click a cell to edit. Press Enter or click away to save. Press Esc to cancel.</CardDescription>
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
                        <TableHead className="w-[150px] text-left align-middle border-l">Bloom's Level</TableHead>
                        <TableHead className="w-[100px] text-left align-middle border-l">Weightage</TableHead>
                        {evaluationLevels.map(level => (
                            <TableHead key={level.id} className="min-w-[250px] border-l p-3 align-top text-left">
                                <p className="font-bold text-foreground">{level.name}</p>
                            </TableHead>
                        ))}
                        {!isRubricLocked && <TableHead className="w-[100px] text-center align-middle border-l">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {activity.criteria.length > 0 ? (
                    activity.criteria.map((criterion, index) => (
                        <TableRow key={criterion.id}>
                            <TableCell className="align-top text-left pt-5">{index + 1}</TableCell>
                            <TableCell className="sticky left-0 bg-card font-medium align-top text-left border-l p-0">
                                {renderCellContent(criterion, 'text')}
                                <div className="border-t p-0">
                                    {renderCellContent(criterion, 'subText')}
                                </div>
                            </TableCell>
                            <TableCell className="align-middle border-l p-0">{renderCellContent(criterion, 'bloomsLevel')}</TableCell>
                            <TableCell className="text-left align-middle border-l p-0">{renderCellContent(criterion, 'weightage')}</TableCell>
                            {evaluationLevels.map(level => (
                                <TableCell key={level.id} className="border-l align-top text-xs p-0">
                                    {renderCellContent(criterion, `level_${level.id}`)}
                                </TableCell>
                            ))}
                            {!isRubricLocked && (
                                <TableCell className="text-center align-middle border-l">
                                    <Button variant="ghost" size="icon" title="Remove Criterion" onClick={() => setCriteriaToRemove(criterion)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </TableCell>
                            )}
                        </TableRow>
                    ))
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

      {isAddCriteriaFormOpen && (
        <AddCriteriaDialog 
            open={isAddCriteriaFormOpen} 
            setOpen={setIsAddCriteriaFormOpen} 
            onSubmit={handleAddNewCriteria}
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


// A separate component for the Add Criteria Dialog to keep the main component clean
interface AddCriteriaDialogProps {
  onSubmit: (criteria: Omit<Criteria, 'id'>) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const AddCriteriaDialog: React.FC<AddCriteriaDialogProps> = ({ onSubmit, open, setOpen }) => {
  const [formData, setFormData] = useState<Omit<Criteria, 'id'>>({
    text: '',
    subText: '',
    weightage: 0,
    bloomsLevel: '',
    levelDescriptions: {},
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.text || !formData.weightage) {
      toast({ title: "Error", description: "Criterion text and weightage are required.", variant: "destructive" });
      return;
    }
    onSubmit(formData);
    setOpen(false);
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Criterion</DialogTitle>
          <DialogDescription>Define a new evaluation criterion. You can edit details in the table later.</DialogDescription>
        </DialogHeader>
        <form id="add-criteria-form" onSubmit={handleSubmit} className="space-y-4 pt-4">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="newCriteriaText">Criterion Text</Label>
                <Input id="newCriteriaText" value={formData.text} onChange={(e) => setFormData(p => ({...p, text: e.target.value}))} placeholder="e.g., Clarity of Presentation" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="newCriteriaWeightage">Weightage (%)</Label>
                <Input id="newCriteriaWeightage" type="number" value={formData.weightage} onChange={(e) => setFormData(p => ({...p, weightage: Number(e.target.value)}))} placeholder="e.g., 20" />
              </div>
           </div>
        </form>
         <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="add-criteria-form">Add Criterion</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

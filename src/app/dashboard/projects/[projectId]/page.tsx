
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getProjectById, updateProjectActivity, mockStudents, getStudentActivityStatus, getActivityById, mockProjects, predefinedActivityTemplates } from '@/data/mock';
import type { Project, Activity, Criteria } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { PlusCircle, Trash2, Edit3, Eye, BookOpen, Loader2, CheckCircle, Clock, Save, BarChart, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { getStudentById } from '@/data/mock';

interface AddActivityFormProps {
  projectId: string;
  onAddActivity: (activity: Omit<Activity, 'id' | 'criteria' | 'templateName'>) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const AddActivityForm: React.FC<AddActivityFormProps> = ({ projectId, onAddActivity, open, setOpen }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [weightage, setWeightage] = useState<number | string>('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || weightage === '') {
      toast({ title: "Error", description: "Name, Description, and Weightage are required.", variant: "destructive" });
      return;
    }
    onAddActivity({ name, description, weightage: Number(weightage) });
    setName('');
    setDescription('');
    setWeightage('');
    setOpen(false);
    toast({ title: "Success", description: "Activity added successfully." });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Add New Activity</DialogTitle>
          <DialogDescription>Define a new activity for this project.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="activityName">Activity Name</Label>
            <Input id="activityName" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Initial Site Visit" />
          </div>
          <div>
            <Label htmlFor="activityDescription">Activity Description</Label>
            <Textarea id="activityDescription" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detailed task breakdown and expected outcomes." rows={5} />
          </div>
          <div>
            <Label htmlFor="activityWeightage">Weightage (%)</Label>
            <Input id="activityWeightage" type="number" value={weightage} onChange={(e) => setWeightage(e.target.value)} placeholder="e.g., 20" />
          </div>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit">Add Activity</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

interface EditActivityFormProps {
  activity: Activity;
  project: Project;
  onEditActivity: (activityId: string, data: { name: string; description: string, weightage: number }) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const EditActivityForm: React.FC<EditActivityFormProps> = ({ activity, project, onEditActivity, open, setOpen }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [weightage, setWeightage] = useState<number | string>('');
  const { toast } = useToast();

  useEffect(() => {
    if (activity) {
      setName(activity.name);
      setDescription(activity.description);
      setWeightage(activity.weightage);
    }
  }, [activity]);

  const otherActivitiesWeightage = useMemo(() => {
    return project.activities
      .filter(act => act.id !== activity.id)
      .reduce((sum, act) => sum + (Number(act.weightage) || 0), 0);
  }, [project.activities, activity.id]);

  const remainingWeightage = 100 - otherActivitiesWeightage;
  const currentTotal = otherActivitiesWeightage + (Number(weightage) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || weightage === '') {
      toast({ title: "Error", description: "Name, Description and Weightage are required.", variant: "destructive" });
      return;
    }
    onEditActivity(activity.id, { name, description, weightage: Number(weightage) });
    setOpen(false); // Closes the dialog
  };
  
  const getWeightageHint = () => {
    const numWeightage = Number(weightage) || 0;
    if (numWeightage > remainingWeightage) {
        return <p className="text-destructive">Total will be {currentTotal}%. Over by {currentTotal - 100}%.</p>;
    } else {
        return <p className="text-muted-foreground">You can use up to {remainingWeightage}% weightage. Current total: {currentTotal}%</p>
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Edit Activity</DialogTitle>
          <DialogDescription>Update the details for "{activity.name}".</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="editActivityName">Activity Name</Label>
            <Input id="editActivityName" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="editActivityDescription">Activity Description</Label>
            <Textarea id="editActivityDescription" value={description} onChange={(e) => setDescription(e.target.value)} rows={5} />
          </div>
          <div>
            <Label htmlFor="editActivityWeightage">Weightage (%)</Label>
            <Input id="editActivityWeightage" type="number" value={weightage} onChange={(e) => setWeightage(e.target.value)} />
            <div className="text-xs pt-1 px-1">
                {getWeightageHint()}
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

interface ManageWeightagesDialogProps {
  project: Project;
  onUpdate: (updatedActivities: Activity[]) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ManageWeightagesDialog: React.FC<ManageWeightagesDialogProps> = ({ project, onUpdate, open, setOpen }) => {
    const [localActivities, setLocalActivities] = useState<Activity[]>([]);
    const { toast } = useToast();
    
    useEffect(() => {
        if(project?.activities) {
             setLocalActivities(JSON.parse(JSON.stringify(project.activities)));
        }
    }, [project, open]);

    const totalWeightage = useMemo(() => {
        return localActivities.reduce((sum, act) => sum + (Number(act.weightage) || 0), 0);
    }, [localActivities]);
    
    const handleWeightageChange = (activityId: string, newWeightage: string) => {
        const updated = localActivities.map(act => 
            act.id === activityId ? { ...act, weightage: Number(newWeightage) || 0 } : act
        );
        setLocalActivities(updated);
    };

    const handleSave = () => {
        if (totalWeightage !== 100) {
            toast({
                title: "Invalid Total Weightage",
                description: "The sum of all activity weightages must be exactly 100%.",
                variant: "destructive",
            });
            return;
        }
        onUpdate(localActivities);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Manage Activity Weightages</DialogTitle>
                    <DialogDescription>Adjust the weightage for each activity. The total must equal 100%.</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    {localActivities.map(activity => (
                        <div key={activity.id} className="grid grid-cols-3 items-center gap-4">
                            <Label htmlFor={`weightage-${activity.id}`} className="col-span-2 truncate">{activity.name}</Label>
                            <Input 
                                id={`weightage-${activity.id}`} 
                                type="number" 
                                value={activity.weightage}
                                onChange={(e) => handleWeightageChange(activity.id, e.target.value)}
                                className="w-full"
                            />
                        </div>
                    ))}
                </div>
                 <DialogFooter className="sm:flex-col sm:space-y-2">
                    <div className={cn("p-2 rounded-md text-sm font-bold text-center", totalWeightage === 100 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}>
                        Total Weightage: {totalWeightage}%
                    </div>
                    <div className="flex justify-end gap-2">
                        <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                        <Button onClick={handleSave}>Save Changes</Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};


export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { user, role } = useAuth();
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  
  useEffect(() => {
    const foundProject = getProjectById(projectId);
    setProject(foundProject ? JSON.parse(JSON.stringify(foundProject)) : null);
  }, [projectId]);


  const [isAddActivityDialogOpen, setIsAddActivityDialogOpen] = useState(false);
  const [activityToRemove, setActivityToRemove] = useState<Activity | null>(null);
  const [activityToEdit, setActivityToEdit] = useState<Activity | null>(null);
  const [isWeightageDialogOpen, setIsWeightageDialogOpen] = useState(false);

  const totalActivitiesWeightage = useMemo(() => {
      return project?.activities.reduce((sum, act) => sum + (Number(act.weightage) || 0), 0) || 0;
  }, [project]);


  const handleAddActivity = (newActivityData: Omit<Activity, 'id' | 'criteria' | 'templateName'>) => {
    if (!project) return;
    const newActivity: Activity = {
      id: `a${Date.now()}`,
      ...newActivityData,
      criteria: [],
    };
    
    updateProjectActivity(projectId, newActivity, 'add');
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId))));
  };
  
  const handleEditActivity = (activityId: string, updatedData: { name: string; description: string, weightage: number }) => {
    if (!project) return;
    const activityToUpdate = project.activities.find(a => a.id === activityId);
    if (!activityToUpdate) return;
    
    const updatedActivity = { ...activityToUpdate, ...updatedData };
    
    updateProjectActivity(projectId, updatedActivity, 'update');
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId))));
    toast({ title: "Success", description: "Activity updated successfully." });
    setActivityToEdit(null);
  };

  const handleUpdateAllWeightages = useCallback((updatedActivities: Activity[]) => {
      if (!project) return;
      updatedActivities.forEach(activity => {
          updateProjectActivity(project.id, activity, 'update');
      });
      setProject(JSON.parse(JSON.stringify(getProjectById(project.id))));
      toast({title: "Success", description: "Activity weightages updated."});
  }, [project]);


  const handleRemoveActivity = (activityId: string) => {
    if (!project) return;
    const activityToRemove = project.activities.find(a => a.id === activityId);
    if (!activityToRemove) return;

    updateProjectActivity(projectId, activityToRemove, 'remove');
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId))));
    setActivityToRemove(null);
    toast({ title: "Success", description: "Activity removed." });
  };

  const handleUseTemplate = (template: typeof predefinedActivityTemplates[number]) => {
     if (!project) return;
     
     const originalProject = mockProjects.find(p => p.id === projectId);
     const activityId = `${projectId}-activity-${template.name.replace(/\s+/g, '-')}`;
     const existingActivity = originalProject?.allActivities.find(a => a.id === activityId);

     if(existingActivity) {
        updateProjectActivity(projectId, existingActivity, 'restore');
     } else {
        const newActivity: Activity = {
            id: activityId,
            name: template.name,
            description: template.description,
            templateName: template.name,
            weightage: template.weightage || 0,
            criteria: template.criteria ? template.criteria.map((c, i) => ({ ...c, id: `c-${Date.now()}-${i}`, levelDescriptions: c.levelDescriptions || {} })) : [],
        };
        updateProjectActivity(projectId, newActivity, 'add');
     }
    
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId))));
    toast({ title: "Template Applied", description: `Activity "${template.name}" added.` });
  };

  const studentActivityStatuses = useMemo(() => {
    if (!project) return [];
    if (role === 'Student' && user) {
        // Find the student record associated with the logged-in user
        const studentRecord = mockStudents.find(s => s.userId === user.id);
        if (!studentRecord) return project.activities;
      
        return project.activities.map(activity => {
            const status = getStudentActivityStatus(studentRecord.id, activity.id);
            return {
            ...activity,
            studentStatus: status?.status || 'Pending',
            };
        });
    }
    return project.activities;
  }, [project, role, user]);

  const usedTemplateNames = useMemo(() => {
    if (!project) return new Set<string>();
    return new Set(project.activities.map(a => a.templateName).filter((name): name is string => !!name));
  }, [project]);


  if (!project) {
    return (
      <div className="flex min-h-[calc(100vh-theme(spacing.32))] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Loading project details...</p>
      </div>
    );
  }

  // Find the student record for the logged-in user if they are a student
  const student = role === 'Student' && user ? getStudentById(mockStudents.find(s => s.userId === user.id)?.id || '') : null;


  return (
    <div className="space-y-6">
      <Card className="shadow-lg bg-accent/80">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-accent-foreground">{project.title}</CardTitle>
          <CardDescription className="text-sm text-accent-foreground/90">{project.description}</CardDescription>
           {totalActivitiesWeightage !== 100 && (role === 'Admin' || role === 'Faculty') && (
            <div className="!mt-4 p-3 rounded-md bg-red-100 dark:bg-red-900/30 border border-red-400/50">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-800 dark:text-red-300">Weightage Mismatch</p>
                  <p className="text-sm text-red-700 dark:text-red-400">
                    The total weightage for all activities is currently {totalActivitiesWeightage}%. It must be exactly 100% for correct evaluation.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardHeader>
      </Card>

      <Card className="shadow-xl">
        <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle className="text-2xl font-headline">Activities</CardTitle>
            <CardDescription>Manage or view activities for this project.</CardDescription>
          </div>
          {(role === 'Admin' || role === 'Faculty') && (
            <div className="flex flex-wrap gap-2">
                <Button onClick={() => setIsAddActivityDialogOpen(true)} className="w-full sm:w-auto">
                    <PlusCircle /> Add Activity
                </Button>
                <Button onClick={() => setIsWeightageDialogOpen(true)} variant="outline" className="w-full sm:w-auto">
                    <BarChart /> Manage Weightages
                </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {(role === 'Admin' || role === 'Faculty') && (
            <Card className="mb-6 p-4 bg-muted/30 border border-dashed">
              <h3 className="text-sm font-medium mb-2">Use Activity Template</h3>
              <p className="text-xs text-muted-foreground mb-3">Click a template to add it as a new activity with a pre-defined rubric.</p>
              <div className="flex flex-wrap gap-2">
                {predefinedActivityTemplates
                    .filter(template => !usedTemplateNames.has(template.name))
                    .map(template => (
                    <Button key={template.name} variant="outline" size="sm" onClick={() => handleUseTemplate(template)}>
                       {template.name}
                    </Button>
                ))}
                {predefinedActivityTemplates.filter(template => !usedTemplateNames.has(template.name)).length === 0 && (
                    <p className="text-xs text-muted-foreground italic">All available templates have been used for this project.</p>
                )}
              </div>
            </Card>
          )}

          {studentActivityStatuses.length > 0 ? (
            <div className="space-y-4">
              {studentActivityStatuses.map((activity, index) => (
                <Card key={activity.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">
                          {`${index + 1}. `}
                          {activity.name}
                        </CardTitle>
                        <CardDescription className="mt-1 text-sm whitespace-pre-wrap line-clamp-3">{activity.description}</CardDescription>
                      </div>
                      <div className="flex items-center gap-4">
                        {(role === 'Admin' || role === 'Faculty') && (
                          <div className="text-right">
                              <p className="text-xs text-muted-foreground">Weightage</p>
                              <p className="text-lg font-bold text-primary">{activity.weightage}%</p>
                          </div>
                        )}
                        {role === 'Student' && (activity as Activity & {studentStatus: string}).studentStatus && (
                          <Badge variant={(activity as Activity & {studentStatus: string}).studentStatus === 'Completed' ? 'default' : 'secondary'} className="capitalize whitespace-nowrap">
                          {(activity as Activity & {studentStatus: string}).studentStatus === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                            {(activity as Activity & {studentStatus: string}).studentStatus}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  {(role === 'Admin' || role === 'Faculty') && (
                    <CardFooter className="flex flex-wrap justify-end gap-2 bg-muted/50 py-3 px-4 border-t">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/projects/${projectId}/activities/${activity.id}/evaluation`}>
                          <BookOpen /> View Rubric
                        </Link>
                      </Button>
                      <Button style={{ backgroundColor: '#ff751f', color: 'white' }} size="sm" asChild>
                        <Link href={`/dashboard/projects/${projectId}/activities/${activity.id}/rubric`}>
                          <Edit3 /> Manage Rubric
                        </Link>
                      </Button>
                       <Button variant="outline" size="sm" onClick={() => setActivityToEdit(activity)}>
                        <Edit3 /> Edit Activity
                      </Button>
                      <Button size="sm" onClick={() => setActivityToRemove(activity)} style={{ backgroundColor: '#ff3131', color: 'white' }}>
                        <Trash2 /> Remove
                      </Button>
                    </CardFooter>
                  )}
                   {role === 'Student' && student && (
                     <CardFooter className="flex justify-end">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/students/${student.id}?activityId=${activity.id}`}>
                            <Eye /> View My Feedback
                          </Link>
                        </Button>
                     </CardFooter>
                   )}
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8 rounded-lg border-2 border-dashed border-muted">
              <p>
                {role === 'Admin' || role === 'Faculty' ? 'No activities added to this project yet. Click "Add Activity" or use a template to begin.' : 'No activities available for this project yet.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {(role === 'Admin' || role === 'Faculty') && <AddActivityForm projectId={projectId} open={isAddActivityDialogOpen} setOpen={setIsAddActivityDialogOpen} onAddActivity={handleAddActivity} />}
      
      {(role === 'Admin' || role === 'Faculty') && activityToEdit && project && (
        <EditActivityForm
          activity={activityToEdit}
          project={project}
          onEditActivity={handleEditActivity}
          open={!!activityToEdit}
          setOpen={(isOpen) => {
            if (!isOpen) {
              setActivityToEdit(null);
            }
          }}
        />
      )}

      {(role === 'Admin' || role === 'Faculty') && activityToRemove && (
        <Dialog open={!!activityToRemove} onOpenChange={() => setActivityToRemove(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Removal</DialogTitle>
              <DialogDescription>
                Are you sure you want to remove the activity "{activityToRemove.name}"? This will hide it from the project, but you can restore it later.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setActivityToRemove(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => handleRemoveActivity(activityToRemove.id)}>Remove</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {(role === 'Admin' || role === 'Faculty') && project && (
        <ManageWeightagesDialog
            project={project}
            onUpdate={handleUpdateAllWeightages}
            open={isWeightageDialogOpen}
            setOpen={setIsWeightageDialogOpen}
        />
      )}
    </div>
  );
}

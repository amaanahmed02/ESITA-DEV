
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getProjectById, updateProjectActivity, mockStudents, getStudentActivityStatus, getActivityById, mockProjects } from '@/data/mock';
import type { Project, Activity, Criteria } from '@/types';
import { predefinedActivityTemplates, dataCollectionRubric } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { PlusCircle, Trash2, Edit3, Eye, BookOpen, Loader2, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

interface AddActivityFormProps {
  projectId: string;
  onAddActivity: (activity: Omit<Activity, 'id' | 'criteria'>, criteria?: Omit<Criteria, 'id' | 'levelDescriptions' | 'subText'>[]) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const AddActivityForm: React.FC<AddActivityFormProps> = ({ projectId, onAddActivity, open, setOpen }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      toast({ title: "Error", description: "Name and Description are required.", variant: "destructive" });
      return;
    }
    onAddActivity({ name, description });
    setName('');
    setDescription('');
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
  onEditActivity: (activityId: string, data: { name: string; description: string }) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const EditActivityForm: React.FC<EditActivityFormProps> = ({ activity, onEditActivity, open, setOpen }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (activity) {
      setName(activity.name);
      setDescription(activity.description);
    }
  }, [activity]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      toast({ title: "Error", description: "Name and Description are required.", variant: "destructive" });
      return;
    }
    onEditActivity(activity.id, { name, description });
    setOpen(false); // Closes the dialog
  };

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
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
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
  
  // This effect will re-fetch and re-render when the underlying mock data changes
  useEffect(() => {
    const foundProject = getProjectById(projectId);
    setProject(foundProject ? JSON.parse(JSON.stringify(foundProject)) : null);
  }, [projectId]);


  const [isAddActivityDialogOpen, setIsAddActivityDialogOpen] = useState(false);
  const [activityToRemove, setActivityToRemove] = useState<Activity | null>(null);
  const [activityToEdit, setActivityToEdit] = useState<Activity | null>(null);

  const handleAddActivity = (newActivityData: Omit<Activity, 'id' | 'criteria'>) => {
    if (!project) return;
    const newActivity: Activity = {
      id: `a${Date.now()}`,
      ...newActivityData,
      criteria: [],
    };
    
    updateProjectActivity(projectId, newActivity, 'add');
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId))));
  };
  
  const handleEditActivity = (activityId: string, updatedData: { name: string; description: string }) => {
    if (!project) return;
    const activityToUpdate = project.activities.find(a => a.id === activityId);
    if (!activityToUpdate) return;
    
    const updatedActivity = { ...activityToUpdate, ...updatedData };
    
    updateProjectActivity(projectId, updatedActivity, 'update');
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId)))); // Re-fetch and re-render
    toast({ title: "Success", description: "Activity updated successfully." });
    setActivityToEdit(null);
  };


  const handleRemoveActivity = (activityId: string) => {
    if (!project) return;
    const activityToRemove = project.activities.find(a => a.id === activityId);
    if (!activityToRemove) return;

    updateProjectActivity(projectId, activityToRemove, 'remove');
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId)))); // Re-fetch and re-render
    setActivityToRemove(null);
    toast({ title: "Success", description: "Activity removed." });
  };

  const handleUseTemplate = (template: typeof predefinedActivityTemplates[number]) => {
     if (!project) return;
     
     // Find the original project from the main mock data source to check for the activity
     const originalProject = mockProjects.find(p => p.id === projectId);
     const activityId = `${projectId}-activity-${template.name.replace(/\s+/g, '-')}`;
     const existingActivity = originalProject?.allActivities.find(a => a.id === activityId);

     if(existingActivity) {
        // Restore the activity instead of creating a new one
        updateProjectActivity(projectId, existingActivity, 'restore');
     } else {
        // This case should ideally not happen if addMockProject creates all activities
        const newActivity: Activity = {
            id: activityId,
            name: template.name,
            description: template.description,
            templateName: template.name,
            criteria: template.criteria ? template.criteria.map((c, i) => ({ ...c, id: `c-${Date.now()}-${i}`, levelDescriptions: {} })) : [],
        };
        updateProjectActivity(projectId, newActivity, 'add');
     }
    
    setProject(JSON.parse(JSON.stringify(getProjectById(projectId))));
    toast({ title: "Template Applied", description: `Activity "${template.name}" added.` });
  };

  const studentActivityStatuses = useMemo(() => {
    if (!project) return [];
    if (role === 'Student' && user) {
      return project.activities.map(activity => {
        const studentRecord = mockStudents.find(s => s.userId === user.id);
        const status = studentRecord ? getStudentActivityStatus(studentRecord.id, activity.id) : { studentId: '', activityId: activity.id, status: 'Pending' };
        return {
          ...activity,
          studentStatus: status?.status || 'Pending',
        };
      });
    }
    return project.activities; // For admin/faculty, return activities as is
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

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl font-headline text-primary">{project.title}</CardTitle>
          <CardDescription className="text-md whitespace-pre-wrap line-clamp-3">{project.description}</CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle className="text-2xl font-headline">Activities</CardTitle>
            <CardDescription>Manage or view activities for this project.</CardDescription>
          </div>
          {(role === 'Admin' || role === 'Faculty') && (
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button onClick={() => setIsAddActivityDialogOpen(true)} className="w-full sm:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Activity
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {(role === 'Admin' || role === 'Faculty') && (
            <Card className="mb-6 p-4 bg-muted/30">
              <h3 className="text-sm font-medium mb-2">Use Activity Template</h3>
              <p className="text-xs text-muted-foreground mb-2">Click a template to add it as a new activity with a pre-defined rubric.</p>
              <div className="flex flex-wrap gap-2">
                {predefinedActivityTemplates
                    .filter(template => !usedTemplateNames.has(template.name))
                    .map(template => (
                    <Button key={template.name} variant="secondary" size="sm" onClick={() => handleUseTemplate(template)}>
                       {template.name}
                    </Button>
                ))}
                {predefinedActivityTemplates.filter(template => !usedTemplateNames.has(template.name)).length === 0 && (
                    <p className="text-xs text-muted-foreground">All available templates have been used for this project.</p>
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
                          {(role === 'Admin' || role === 'Faculty') && `${index + 1}. `}
                          {activity.name}
                          {activity.templateName && <Badge variant="outline" className="ml-2 text-xs">{activity.templateName}</Badge>}
                        </CardTitle>
                        <CardDescription className="mt-1 text-sm whitespace-pre-wrap line-clamp-3">{activity.description}</CardDescription>
                      </div>
                      {role === 'Student' && (activity as Activity & {studentStatus: string}).studentStatus && (
                        <Badge variant={(activity as Activity & {studentStatus: string}).studentStatus === 'Completed' ? 'default' : 'secondary'} className="capitalize whitespace-nowrap">
                         {(activity as Activity & {studentStatus: string}).studentStatus === 'Completed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                          {(activity as Activity & {studentStatus: string}).studentStatus}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  {(role === 'Admin' || role === 'Faculty') && (
                    <CardFooter className="flex flex-wrap justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/projects/${projectId}/activities/${activity.id}/evaluation`}>
                          <BookOpen className="mr-2 h-4 w-4" /> View Rubric
                        </Link>
                      </Button>
                      <Button variant="default" size="sm" asChild>
                        <Link href={`/dashboard/projects/${projectId}/activities/${activity.id}/rubric`}>
                          <Edit3 className="mr-2 h-4 w-4" /> Manage Rubric
                        </Link>
                      </Button>
                       <Button variant="outline" size="sm" onClick={() => setActivityToEdit(activity)}>
                        <Edit3 className="mr-2 h-4 w-4" /> Edit Activity
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => setActivityToRemove(activity)}>
                        <Trash2 className="mr-2 h-4 w-4" /> Remove
                      </Button>
                    </CardFooter>
                  )}
                   {role === 'Student' && (
                     <CardFooter className="flex justify-end">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/students/${user?.id}?activityId=${activity.id}`}>
                            <Eye className="mr-2 h-4 w-4" /> View Details & Feedback
                          </Link>
                        </Button>
                     </CardFooter>
                   )}
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              {role === 'Admin' || role === 'Faculty' ? 'No activities added to this project yet. Click "Add Activity" to begin.' : 'No activities available for this project yet.'}
            </p>
          )}
        </CardContent>
      </Card>

      {(role === 'Admin' || role === 'Faculty') && <AddActivityForm projectId={projectId} open={isAddActivityDialogOpen} setOpen={setIsAddActivityDialogOpen} onAddActivity={handleAddActivity} />}
      
      {(role === 'Admin' || role === 'Faculty') && activityToEdit && (
        <EditActivityForm
          activity={activityToEdit}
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
                Are you sure you want to remove the activity "{activityToRemove.name}"? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setActivityToRemove(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => handleRemoveActivity(activityToRemove.id)}>Remove</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

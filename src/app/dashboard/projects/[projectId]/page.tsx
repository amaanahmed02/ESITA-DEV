
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getProjectById, getActivityById, mockProjects, getStudentActivityStatus } from '@/data/mock';
import type { Project, Activity, Criteria, UserRole, SuggestedDescription } from '@/types';
import { predefinedActivityTemplates } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { PlusCircle, Trash2, Edit3, Eye, ArrowLeft, Sparkles, BookOpen, Loader2, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { suggestActivityDescription as genAISuggestDescription } from '@/ai/flows/suggest-activity-description'; // AI Function

interface AddActivityFormProps {
  projectId: string;
  onAddActivity: (activity: Omit<Activity, 'id' | 'criteria'>) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const AddActivityForm: React.FC<AddActivityFormProps> = ({ projectId, onAddActivity, open, setOpen }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isAISuggesting, setIsAISuggesting] = useState(false);
  const { toast } = useToast();

  const handleSuggestDescription = async () => {
    if (!name) {
      toast({ title: "AI Suggestion", description: "Please enter an activity name first.", variant: "default" });
      return;
    }
    setIsAISuggesting(true);
    try {
      const result: SuggestedDescription = await genAISuggestDescription({ prompt: name });
      setDescription(result.description);
      toast({ title: "AI Suggestion", description: "Description generated!" });
    } catch (error) {
      console.error("AI suggestion error:", error);
      toast({ title: "AI Error", description: "Could not generate description.", variant: "destructive" });
    } finally {
      setIsAISuggesting(false);
    }
  };
  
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
            <div className="flex justify-between items-center mb-1">
              <Label htmlFor="activityDescription">Activity Description</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleSuggestDescription} disabled={isAISuggesting || !name}>
                {isAISuggesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Suggest with AI
              </Button>
            </div>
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
  const [isAISuggesting, setIsAISuggesting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (activity) {
      setName(activity.name);
      setDescription(activity.description);
    }
  }, [activity]);

  const handleSuggestDescription = async () => {
    if (!name) {
      toast({ title: "AI Suggestion", description: "Please enter an activity name first.", variant: "default" });
      return;
    }
    setIsAISuggesting(true);
    try {
      const result: SuggestedDescription = await genAISuggestDescription({ prompt: name });
      setDescription(result.description);
      toast({ title: "AI Suggestion", description: "Description generated!" });
    } catch (error) {
      console.error("AI suggestion error:", error);
      toast({ title: "AI Error", description: "Could not generate description.", variant: "destructive" });
    } finally {
      setIsAISuggesting(false);
    }
  };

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
            <div className="flex justify-between items-center mb-1">
              <Label htmlFor="editActivityDescription">Activity Description</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleSuggestDescription} disabled={isAISuggesting || !name}>
                {isAISuggesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Suggest with AI
              </Button>
            </div>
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
  const router = useRouter();
  const { toast } = useToast();

  const [project, setProject] = useState<Project | undefined>(undefined);
  useEffect(() => {
    const foundProject = mockProjects.find(p => p.id === projectId);
    setProject(foundProject ? JSON.parse(JSON.stringify(foundProject)) : undefined);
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
    setProject(prev => prev ? { ...prev, activities: [...prev.activities, newActivity] } : undefined);
  };
  
  const handleEditActivity = (activityId: string, updatedData: { name: string; description: string }) => {
    if (!project) return;
    setProject(prev =>
      prev
        ? {
            ...prev,
            activities: prev.activities.map(a =>
              a.id === activityId ? { ...a, ...updatedData } : a
            ),
          }
        : undefined
    );
    toast({ title: "Success", description: "Activity updated successfully." });
    setActivityToEdit(null);
  };


  const handleRemoveActivity = (activityId: string) => {
    if (!project) return;
    setProject(prev => prev ? { ...prev, activities: prev.activities.filter(a => a.id !== activityId) } : undefined);
    setActivityToRemove(null);
    toast({ title: "Success", description: "Activity removed." });
  };

  const handleUseTemplate = (template: typeof predefinedActivityTemplates[number]) => {
     if (!project) return;
     const newActivity: Activity = {
      id: `a${Date.now()}`,
      name: template.name,
      description: template.description,
      templateName: template.name,
      criteria: [],
    };
    setProject(prev => prev ? { ...prev, activities: [...prev.activities, newActivity] } : undefined);
    toast({ title: "Template Applied", description: `Activity "${template.name}" added.` });
  };

  const studentActivityStatuses = useMemo(() => {
    if (role === 'Student' && user && project) {
      return project.activities.map(activity => {
        const status = getStudentActivityStatus(user.id, activity.id) || { studentId: user.id, activityId: activity.id, status: 'Pending' };
        return {
          ...activity,
          studentStatus: status.status,
        };
      });
    }
    return project?.activities || [];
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
          <CardDescription className="text-md whitespace-pre-wrap">{project.description}</CardDescription>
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
              <h3 className="text-sm font-medium mb-2">Use Activity Template:</h3>
              <div className="flex flex-wrap gap-2">
                {predefinedActivityTemplates
                  .filter(template => !usedTemplateNames.has(template.name))
                  .map(template => (
                  <Button key={template.name} variant="outline" size="sm" onClick={() => handleUseTemplate(template)}>
                    <BookOpen className="mr-2 h-3 w-3" /> {template.name}
                  </Button>
                ))}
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
                          <Edit3 className="mr-2 h-4 w-4" /> Manage Rubric
                        </Link>
                      </Button>
                       <Button variant="ghost" size="sm" onClick={() => setActivityToEdit(activity)}>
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

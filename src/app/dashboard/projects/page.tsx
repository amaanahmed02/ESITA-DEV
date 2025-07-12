
"use client";
import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardFooter, CardTitle } from '@/components/ui/card';
import { FolderKanban, PlusCircle, Search, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { mockProjects } from '@/data/mock';
import type { Project, Activity, Criteria } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dataCollectionRubric } from '@/types';

const AddProjectForm = ({ onAddProject, open, setOpen }: { onAddProject: (project: Omit<Project, 'id' | 'adminId' | 'activities'>) => void, open: boolean, setOpen: (open: boolean) => void }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      toast({ title: "Error", description: "Title and Description are required.", variant: "destructive" });
      return;
    }
    onAddProject({ title, description });
    setTitle('');
    setDescription('');
    setOpen(false);
    toast({ title: "Success", description: "Project added successfully." });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Add New Project</DialogTitle>
          <DialogDescription>Enter the details for the new project.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="projectTitle">Project Title</Label>
            <Input id="projectTitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Sustainable Resort Design" />
          </div>
          <div>
            <Label htmlFor="projectDescription">Project Description</Label>
            <Textarea id="projectDescription" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detailed description of the project objectives and scope." rows={4}/>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Add Project</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const RemoveProjectDialog = ({ open, setOpen, projects, onRemoveProject }: { 
  open: boolean, 
  setOpen: (open: boolean) => void, 
  projects: Project[], 
  onRemoveProject: (projectId: string) => void 
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);
  const { toast } = useToast();

  const handleConfirmRemove = () => {
    if (!selectedProjectId) {
      toast({ title: "Error", description: "Please select a project to remove.", variant: "destructive" });
      return;
    }
    onRemoveProject(selectedProjectId);
    setSelectedProjectId(undefined);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Remove Project</DialogTitle>
          <DialogDescription>Select a project to permanently remove. This action cannot be undone.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Label htmlFor="project-select">Project to Remove</Label>
          <Select onValueChange={setSelectedProjectId} value={selectedProjectId}>
            <SelectTrigger id="project-select">
              <SelectValue placeholder="Select a project..." />
            </SelectTrigger>
            <SelectContent>
              {projects.map(project => (
                <SelectItem key={project.id} value={project.id}>
                  {project.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">Cancel</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleConfirmRemove} disabled={!selectedProjectId}>
            Remove Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


export default function ProjectsPage() {
  const { user, role } = useAuth();
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddProjectDialogOpen, setIsAddProjectDialogOpen] = useState(false);
  const [isRemoveProjectDialogOpen, setIsRemoveProjectDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAddProject = (newProjectData: Omit<Project, 'id' | 'adminId' | 'activities'>) => {
    if (!user) return;

    const dataCollectionActivity: Activity = {
        id: `a${Date.now()}`,
        name: 'Data Collection',
        description: 'Gathering relevant data for the project.',
        templateName: 'Data Collection',
        criteria: dataCollectionRubric.map(crit => ({
            id: `c${Date.now()}-${Math.random()}`,
            text: crit.text,
            subText: crit.subText,
            weightage: crit.weightage,
            levelDescriptions: crit.levelDescriptions || {}
        })),
    };

    const newProject: Project = {
      id: `p${Date.now()}`,
      ...newProjectData,
      adminId: user.id,
      activities: [dataCollectionActivity], // Always add Data Collection
    };

    mockProjects.unshift(newProject);
    setProjects([...mockProjects]);
  };
  
  const handleRemoveProject = (projectId: string) => {
    const projectIndex = mockProjects.findIndex(p => p.id === projectId);
    if(projectIndex !== -1) {
        mockProjects.splice(projectIndex, 1);
    }
    setProjects([...mockProjects]);
    toast({ title: "Success", description: "Project removed successfully." });
  };

  const displayedProjects = useMemo(() => {
    return projects.filter(project =>
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [projects, searchTerm]);

  const pageTitle = (role === 'Admin' || role === 'Faculty') ? 'Project Management' : 'My Projects';
  const pageDescription = (role === 'Admin' || role === 'Faculty') 
    ? 'Create, search, and manage academic projects and their activities.'
    : 'View your assigned projects and their activities.';

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center">
            <FolderKanban className="mr-3 h-6 w-6 text-primary" /> {pageTitle}
          </CardTitle>
          <CardDescription>{pageDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search projects by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {(role === 'Admin' || role === 'Faculty') && (
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <Button onClick={() => setIsAddProjectDialogOpen(true)} className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Project
                </Button>
                <Button variant="destructive" onClick={() => setIsRemoveProjectDialogOpen(true)} className="w-full sm:w-auto">
                  <Trash2 className="mr-2 h-4 w-4" /> Remove Project
                </Button>
              </div>
            )}
          </div>

          {displayedProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedProjects.map((project) => (
                <Card key={project.id} className="flex flex-col hover:shadow-xl transition-shadow duration-200">
                  <CardHeader className="flex-grow">
                    <CardTitle className="text-xl font-semibold line-clamp-2">{project.title}</CardTitle>
                    <CardDescription className="text-sm line-clamp-3 h-[3.75rem]">{project.description}</CardDescription>
                  </CardHeader>
                  <CardFooter className="flex justify-between items-center border-t pt-4 mt-auto">
                    <p className="text-xs text-muted-foreground">
                      {project.activities.length} {project.activities.length === 1 ? 'activity' : 'activities'}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button asChild size="sm">
                        <Link href={`/dashboard/projects/${project.id}`}>
                          <Eye className="mr-2 h-4 w-4" /> View
                        </Link>
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <FolderKanban className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg text-muted-foreground">
                {searchTerm ? 'No projects match your search.' : ((role === 'Admin' || role === 'Faculty') ? 'No projects created yet.' : 'No projects assigned to you yet.')}
              </p>
              {(role === 'Admin' || role === 'Faculty') && !searchTerm && (
                <Button onClick={() => setIsAddProjectDialogOpen(true)} className="mt-4">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Your First Project
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      
      {(role === 'Admin' || role === 'Faculty') && (
        <>
          <AddProjectForm open={isAddProjectDialogOpen} setOpen={setIsAddProjectDialogOpen} onAddProject={handleAddProject} />
          <RemoveProjectDialog open={isRemoveProjectDialogOpen} setOpen={setIsRemoveProjectDialogOpen} projects={projects} onRemoveProject={handleRemoveProject} />
        </>
      )}
    </div>
  );
}

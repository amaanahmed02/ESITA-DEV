
"use client";
import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardFooter, CardTitle } from '@/components/ui/card';
import { FolderKanban, PlusCircle, Search, Eye } from 'lucide-react';
import Link from 'next/link';
import { mockProjects } from '@/data/mock';
import type { Project } from '@/types';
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


export default function ProjectsPage() {
  const { user, role } = useAuth();
  const [projects, setProjects] = useState<Project[]>(mockProjects); // For admin, all projects. For student, filter based on assignment.
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddProjectDialogOpen, setIsAddProjectDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAddProject = (newProjectData: Omit<Project, 'id' | 'adminId' | 'activities'>) => {
    if (!user) return;
    const newProject: Project = {
      id: `p${Date.now()}`, // Simple unique ID
      ...newProjectData,
      adminId: user.id,
      activities: [], // New projects start with no activities
    };
    setProjects(prev => [newProject, ...prev]);
  };
  
  const displayedProjects = useMemo(() => {
    let filtered = projects.filter(project =>
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    // If student, further filter to show only their projects (mock logic)
    // In a real app, this would be based on actual student-project assignments.
    // For this demo, students see all projects.
    // if (role === 'Student') {
    //   filtered = filtered.filter(p => p.id === 'p001'); // Example: student is only on project p001
    // }
    return filtered;
  }, [projects, searchTerm, role]);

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
              <Button onClick={() => setIsAddProjectDialogOpen(true)} className="w-full sm:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Project
              </Button>
            )}
          </div>

          {displayedProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedProjects.map((project) => (
                <Card key={project.id} className="flex flex-col hover:shadow-xl transition-shadow duration-200">
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold line-clamp-2">{project.title}</CardTitle>
                    <CardDescription className="text-sm line-clamp-3 h-[3.75rem]">{project.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-xs text-muted-foreground">
                      {project.activities.length} {project.activities.length === 1 ? 'activity' : 'activities'}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button asChild className="w-full">
                      <Link href={`/dashboard/projects/${project.id}`}>
                        <Eye className="mr-2 h-4 w-4" /> View Details
                      </Link>
                    </Button>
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
      {(role === 'Admin' || role === 'Faculty') && <AddProjectForm open={isAddProjectDialogOpen} setOpen={setIsAddProjectDialogOpen} onAddProject={handleAddProject} />}
    </div>
  );
}



import type { User, Student, Project, Activity, StudentEvaluation, EvaluationLevelId, ActivityStatus, Criteria } from '@/types';
import { evaluationLevels, dataCollectionRubric, literatureCaseStudyRubric, siteAnalysisRubric, conceptualDesignRubric, liveCaseStudyRubric, designRubric } from '@/types';

export const predefinedActivityTemplates: (Omit<Activity, 'id' | 'criteria'> & {criteria?: Omit<Criteria, 'id'>[]})[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', criteria: dataCollectionRubric },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', criteria: literatureCaseStudyRubric },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', criteria: siteAnalysisRubric },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', criteria: conceptualDesignRubric },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', criteria: liveCaseStudyRubric },
  { name: 'Design', description: 'Developing the final design submission.', criteria: designRubric },
];

export let mockUsers: (User & { password?: string })[] = [];

export const addMockUser = (user: User, password?: string) => {
    if (!mockUsers.some(u => u.email === user.email)) {
        mockUsers.push({ ...user, password });
    }
};

export const getUserByEmail = (email: string): (User & { password?: string }) | undefined => {
    return mockUsers.find(u => u.email?.toLowerCase() === email.toLowerCase());
};

export const exampleAdminUser: User = {
  id: 'admin-001',
  name: 'Dr. Admin Doe',
  email: 'admin@example.com',
  role: 'Admin',
  institution: 'Tech University',
  department: 'Computer Science',
  academicYear: '2023-2024',
  semester: '1',
};

export const exampleStudentUser: User = {
  id: 'student-001',
  name: 'John Student',
  email: 'student@example.com',
  role: 'Student',
  institution: 'Tech University',
  department: 'Computer Science',
  academicYear: '2023-2024',
  semester: '1',
};

export let mockStudents: Student[] = [
  { id: 's001', rollNo: 'CS001', name: 'Alice Wonderland', userId: 'student-001', email: 'student@example.com', institution: 'Wonderland University', department: 'Logic & Riddles' },
  { id: 's002', rollNo: 'CS002', name: 'Bob The Builder' },
  { id: 's003', rollNo: 'CS003', name: 'Charlie Brown' },
  { id: 's004', rollNo: 'CS004', name: 'Diana Prince' },
  { id: 's005', rollNo: 'CS005', name: 'Edward Scissorhands' },
];

export const addMockStudent = (user: User) => {
  const existingStudent = mockStudents.find(s => s.userId === user.id || s.email === user.email);
  if (existingStudent) {
    // Update existing student record with details from the user object
    existingStudent.name = user.name || existingStudent.name;
    existingStudent.email = user.email;
    existingStudent.userId = user.id;
    existingStudent.institution = user.institution;
    existingStudent.department = user.department;
    existingStudent.academicYear = user.academicYear;
    existingStudent.semester = user.semester;
    existingStudent.semesterType = user.semesterType;
    return;
  }
  
  const newStudent: Student = {
    id: `s${Date.now()}`,
    rollNo: `GEN${Date.now().toString().slice(-4)}`,
    name: user.name || 'New Student',
    userId: user.id,
    email: user.email,
    institution: user.institution,
    department: user.department,
    academicYear: user.academicYear,
    semester: user.semester,
    semesterType: user.semesterType,
  };
  mockStudents.push(newStudent);
};

export const getStudentByEmail = (email: string): Student | undefined => {
    return mockStudents.find(s => s.email?.toLowerCase() === email.toLowerCase());
}

export const removeMockStudent = (studentId: string) => {
  const index = mockStudents.findIndex(s => s.id === studentId);
  if (index > -1) {
    mockStudents.splice(index, 1);
  }
};

export let mockProjects: Project[] = [
  // Initial project is now added via addMockProject to ensure consistency
];

export let mockActivityStatuses: ActivityStatus[] = [];

export let mockStudentEvaluations: StudentEvaluation[] = [];

// --- Data Manipulation Functions ---

export const addMockProject = (newProjectData: Omit<Project, 'id' | 'adminId' | 'activities' | 'allActivities'>, adminId: string) => {
    const projectId = `p${Date.now()}`;
    
    // Create a comprehensive list of all possible templated activities for this project
    const allActivities: Activity[] = predefinedActivityTemplates.map(template => ({
      id: `${projectId}-activity-${template.name.replace(/\s+/g, '-')}`, // Stable ID
      name: template.name,
      description: template.description,
      templateName: template.name,
      criteria: (template.criteria || []).map(crit => ({
          ...crit,
          id: `c-${projectId}-${template.name.replace(/\s+/g, '-')}-${Math.random()}`, // Criteria IDs can be dynamic
          levelDescriptions: crit.levelDescriptions || {}
      })),
    }));

    const newProject: Project = {
      id: projectId,
      ...newProjectData,
      adminId: adminId,
      activities: allActivities, // Start with all activities visible
      allActivities: allActivities, // Store a master list
    };

    mockProjects.unshift(newProject);
};

// Initialize with a default project
if (mockProjects.length === 0) {
    addMockProject({
        title: 'SUSTAINABLE RESORT RETREAT',
        description: 'Design an ecologically sustainable resort, enabling students to demonstrate comprehension of site-responsive architecture, landscape design, and hospitality requirements.',
    }, 'admin-001');
}


// This function is now the single source of truth for modifying activities.
export const updateProjectActivity = (projectId: string, activityToUpdate: Activity, action: 'add' | 'update' | 'remove' | 'restore') => {
  const projectIndex = mockProjects.findIndex(p => p.id === projectId);
  if (projectIndex === -1) {
    console.error("Project not found for update:", projectId);
    return;
  }

  const project = mockProjects[projectIndex];
  
  if (action === 'add') {
    // For non-templated activities
    if (!project.activities.some(a => a.id === activityToUpdate.id)) {
        project.activities.push(activityToUpdate);
        project.allActivities.push(activityToUpdate); // Also add to master list
    }
  } else if (action === 'update') {
    const activityIndex = project.activities.findIndex(a => a.id === activityToUpdate.id);
    const allActivityIndex = project.allActivities.findIndex(a => a.id === activityToUpdate.id);
    
    if (activityIndex > -1) {
      project.activities[activityIndex] = activityToUpdate;
    }
    if (allActivityIndex > -1) {
      project.allActivities[allActivityIndex] = activityToUpdate; // Update master list too
    }
  } else if (action === 'remove') {
    // We no longer delete from allActivities, just from the active list
    project.activities = project.activities.filter(a => a.id !== activityToUpdate.id);
  } else if (action === 'restore') {
     // Add back to the active list if it's not already there
    if (!project.activities.some(a => a.id === activityToUpdate.id)) {
        project.activities.push(activityToUpdate);
    }
  }
};


// --- Data Retrieval Functions ---
export const getProjectById = (projectId: string): Project | undefined => mockProjects.find(p => p.id === projectId);

export const getActivityById = (activityId: string): Activity | undefined => {
    for (const project of mockProjects) {
        // Check the master list `allActivities` to ensure we can find it even if removed from the active list
        const activity = project.allActivities.find(a => a.id === activityId);
        if (activity) return activity;
    }
    return undefined;
};
export const getStudentById = (studentId: string): Student | undefined => mockStudents.find(s => s.id === studentId);

export const getStudentActivityStatus = (studentId: string, activityId: string): ActivityStatus | undefined => 
  mockActivityStatuses.find(as => as.studentId === studentId && as.activityId === activityId);

export const getStudentEvaluation = (studentId: string, activityId: string): StudentEvaluation | undefined =>
  mockStudentEvaluations.find(se => se.studentId === studentId && se.activityId === activityId);

export const getEvaluationLevelById = (levelId: EvaluationLevelId) => evaluationLevels.find(el => el.id === levelId);

export const saveStudentEvaluation = (evaluationData: Omit<StudentEvaluation, 'id'>, status: ActivityStatus['status']) => {
    const existingIndex = mockStudentEvaluations.findIndex(
        e => e.studentId === evaluationData.studentId && e.activityId === evaluationData.activityId
    );

    if (existingIndex > -1) {
        mockStudentEvaluations[existingIndex] = { ...mockStudentEvaluations[existingIndex], ...evaluationData };
    } else {
        const newEvaluation: StudentEvaluation = {
            id: `se${Date.now()}`,
            ...evaluationData,
        };
        mockStudentEvaluations.push(newEvaluation);
    }
    
    // Also update student status
    const statusIndex = mockActivityStatuses.findIndex(
        s => s.studentId === evaluationData.studentId && s.activityId === evaluationData.activityId
    );

    if(statusIndex > -1) {
        mockActivityStatuses[statusIndex].status = status;
        mockActivityStatuses[statusIndex].totalScore = evaluationData.totalScore;
    } else {
         mockActivityStatuses.push({
            studentId: evaluationData.studentId,
            activityId: evaluationData.activityId,
            status: status,
            totalScore: evaluationData.totalScore
        });
    }
};

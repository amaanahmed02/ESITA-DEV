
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

export let mockStudents: Student[] = [
    { id: 's1', facultyId: 'user-admin-001', rollNo: 'AR/01/21', name: 'Aarav Sharma' },
    { id: 's2', facultyId: 'user-admin-001', rollNo: 'AR/02/21', name: 'Ishita Verma' },
    { id: 's3', facultyId: 'user-admin-001', rollNo: 'AR/03/21', name: 'Rohan Gupta' },
    { id: 's4', facultyId: 'user-admin-001', rollNo: 'AR/04/21', name: 'Priya Singh' },
    { id: 's5', facultyId: 'user-admin-001', rollNo: 'AR/05/21', name: 'Kabir Kumar' },
    { id: 's6', facultyId: 'user-admin-001', rollNo: 'AR/06/21', name: 'Ananya Reddy' },
    { id: 's7', facultyId: 'user-admin-001', rollNo: 'AR/07/21', name: 'Vihaan Joshi' },
    { id: 's8', facultyId: 'user-admin-001', rollNo: 'AR/08/21', name: 'Myra Agarwal' },
    { id: 's9', facultyId: 'user-admin-001', rollNo: 'AR/09/21', name: 'Arjun Mehta' },
    { id: 's10', facultyId: 'user-admin-001', rollNo: 'AR/10/21', name: 'Diya Patel' },
];

export const getMockStudents = (facultyId?: string): Student[] => {
    if (!facultyId) return [];
    return mockStudents.filter(s => s.facultyId === facultyId);
}

export const addMockStudent = (studentData: Omit<Student, 'id' | 'facultyId'>, facultyId: string) => {
    const newStudent: Student = {
        id: `s${Date.now()}`,
        facultyId: facultyId,
        ...studentData
    };
    mockStudents.push(newStudent);
};

export const addMockStudents = (newStudents: Omit<Student, 'id' | 'facultyId'>[], facultyId: string): number => {
  const userStudents = mockStudents.filter(s => s.facultyId === facultyId);
  const existingRollNos = new Set(userStudents.map(s => s.rollNo.toLowerCase()));
  let addedCount = 0;
  
  newStudents.forEach(newStudent => {
    if (!existingRollNos.has(newStudent.rollNo.toLowerCase())) {
      const studentToAdd: Student = {
        id: `s${Date.now()}${Math.random()}`,
        facultyId: facultyId,
        ...newStudent
      };
      mockStudents.push(studentToAdd);
      existingRollNos.add(studentToAdd.rollNo.toLowerCase());
      addedCount++;
    }
  });

  return addedCount;
};

export const getStudentByEmail = (email: string): Student | undefined => {
    return mockStudents.find(s => s.email?.toLowerCase() === email.toLowerCase());
}

export const removeMockStudent = (studentId: string, facultyId: string) => {
  const index = mockStudents.findIndex(s => s.id === studentId && s.facultyId === facultyId);
  if (index > -1) {
    mockStudents.splice(index, 1);
  }
};

export let mockProjects: Project[] = [];

export let mockActivityStatuses: ActivityStatus[] = [];

export let mockStudentEvaluations: StudentEvaluation[] = [];

// --- Data Manipulation Functions ---

export const addMockProject = (newProjectData: Omit<Project, 'id' | 'adminId' | 'activities' | 'allActivities'>, adminId: string) => {
    const projectId = `p${Date.now()}`;
    
    const allActivities: Activity[] = predefinedActivityTemplates.map(template => ({
      id: `${projectId}-activity-${template.name.replace(/\s+/g, '-')}`, // Stable ID
      name: template.name,
      description: template.description,
      templateName: template.name,
      criteria: (template.criteria || []).map(crit => ({
          ...crit,
          id: `c-${projectId}-${template.name.replace(/\s+/g, '-')}-${Math.random()}`,
          levelDescriptions: crit.levelDescriptions || {}
      })),
    }));

    const defaultActivities = allActivities.filter(
        activity => activity.name === 'Data Collection' || activity.name === 'Site Analysis'
    );

    const newProject: Project = {
      id: projectId,
      ...newProjectData,
      adminId: adminId,
      activities: defaultActivities, // Start with default activities
      allActivities: allActivities,
    };

    mockProjects.unshift(newProject);
};

export const removeMockProject = (projectId: string, adminId: string) => {
    const projectIndex = mockProjects.findIndex(p => p.id === projectId && p.adminId === adminId);
    if(projectIndex !== -1) {
        mockProjects.splice(projectIndex, 1);
    }
};

const defaultAdminId = 'user-admin-001';
if (!mockProjects.some(p => p.adminId === defaultAdminId)) {
    addMockProject({
        title: 'SUSTAINABLE RESORT RETREAT',
        description: 'Design an ecologically sustainable resort, enabling students to demonstrate comprehension of site-responsive architecture, landscape design, and hospitality requirements.',
    }, defaultAdminId);
}


export const updateProjectActivity = (projectId: string, activityToUpdate: Activity, action: 'add' | 'update' | 'remove' | 'restore') => {
  const projectIndex = mockProjects.findIndex(p => p.id === projectId);
  if (projectIndex === -1) {
    console.error("Project not found for update:", projectId);
    return;
  }

  const project = mockProjects[projectIndex];
  
  if (action === 'add') {
    if (!project.allActivities.some(a => a.id === activityToUpdate.id)) {
        project.allActivities.push(activityToUpdate);
    }
    if (!project.activities.some(a => a.id === activityToUpdate.id)) {
        project.activities.push(activityToUpdate);
    }
  } else if (action === 'update') {
    const activityIndex = project.activities.findIndex(a => a.id === activityToUpdate.id);
    const allActivityIndex = project.allActivities.findIndex(a => a.id === activityToUpdate.id);
    
    if (activityIndex > -1) {
      project.activities[activityIndex] = activityToUpdate;
    }
    if (allActivityIndex > -1) {
      project.allActivities[allActivityIndex] = activityToUpdate;
    }
  } else if (action === 'remove') {
    project.activities = project.activities.filter(a => a.id !== activityToUpdate.id);
  } else if (action === 'restore') {
    if (!project.activities.some(a => a.id === activityToUpdate.id)) {
        // To maintain order, find where it should be inserted
        const allActivitiesIds = project.allActivities.map(a => a.id);
        const originalIndex = allActivitiesIds.indexOf(activityToUpdate.id);
        project.activities.push(activityToUpdate);
        project.activities.sort((a,b) => allActivitiesIds.indexOf(a.id) - allActivitiesIds.indexOf(b.id));
    }
  }
};


// --- Data Retrieval Functions ---
export const getProjectById = (projectId: string): Project | undefined => mockProjects.find(p => p.id === projectId);

export const getActivityById = (activityId: string): Activity | undefined => {
    for (const project of mockProjects) {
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

    
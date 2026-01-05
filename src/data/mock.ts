

import type { User, Student, Project, Activity, StudentEvaluation, EvaluationLevelId, ActivityStatus, Criteria, SessionType } from '@/types';
import { evaluationLevels, dataCollectionRubric, literatureCaseStudyRubric, siteAnalysisRubric, conceptualDesignRubric, liveCaseStudyRubric, designRubric, bloomsLevels } from '@/types';

export const predefinedActivityTemplates: (Omit<Activity, 'id' | 'criteria'> & {criteria?: Omit<Criteria, 'id'>[]})[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', weightage: 10, criteria: dataCollectionRubric },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', weightage: 15, criteria: literatureCaseStudyRubric },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', weightage: 15, criteria: siteAnalysisRubric },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', weightage: 20, criteria: conceptualDesignRubric },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', weightage: 15, criteria: liveCaseStudyRubric },
  { name: 'Design', description: 'Developing the final design submission.', weightage: 25, criteria: designRubric },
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

export let mockStudents: Student[] = [];

type FilterContext = { academicYear: string; session: SessionType; semester: string; };

export const getMockStudents = (facultyId?: string, filters?: FilterContext): Student[] => {
    if (!facultyId) return [];
    let students = mockStudents.filter(s => s.facultyId === facultyId);
    if (filters) {
        students = students.filter(s => 
            s.academicYear === filters.academicYear &&
            s.session === filters.session &&
            s.semester === filters.semester
        );
    }
    return students;
}

export const addMockStudent = (studentData: Omit<Student, 'id' | 'facultyId' | 'academicYear' | 'session' | 'semester'>, facultyId: string, filters: FilterContext) => {
    const newStudent: Student = {
        id: `s${Date.now()}`,
        facultyId: facultyId,
        ...studentData,
        ...filters
    };
    mockStudents.push(newStudent);
};

export const addMockStudents = (newStudents: Omit<Student, 'id' | 'facultyId' | 'academicYear' | 'session' | 'semester'>[], facultyId: string, filters: FilterContext): number => {
  const userStudents = getMockStudents(facultyId, filters);
  const existingRollNos = new Set(userStudents.map(s => s.rollNo.toLowerCase()));
  let addedCount = 0;
  
  newStudents.forEach(newStudent => {
    if (!existingRollNos.has(newStudent.rollNo.toLowerCase())) {
      const studentToAdd: Student = {
        id: `s${Date.now()}${Math.random()}`,
        facultyId: facultyId,
        ...newStudent,
        ...filters,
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

export const addMockProject = (newProjectData: Omit<Project, 'id' | 'adminId' | 'activities' | 'allActivities' | 'academicYear' | 'session' | 'semester'>, adminId: string, filters: FilterContext) => {
    const projectId = `p${Date.now()}`;
    
    const allActivities: Activity[] = predefinedActivityTemplates.map(template => ({
      id: `${projectId}-activity-${template.name.replace(/\s+/g, '-')}`, // Stable ID
      name: template.name,
      description: template.description,
      templateName: template.name,
      weightage: template.weightage || 0,
      criteria: (template.criteria || []).map(crit => ({
          ...crit,
          id: `c-${projectId}-${template.name.replace(/\s+/g, '-')}-${Math.random()}`,
          levelDescriptions: crit.levelDescriptions || {}
      })),
    }));

    const newProject: Project = {
      id: projectId,
      ...newProjectData,
      adminId: adminId,
      ...filters,
      activities: [], // Start with an empty list of activities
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
    } else {
        // If it's not in allActivities, it's a custom one that needs to be added/updated in both
         if (activityIndex === -1) { // It's a new custom activity
            project.activities.push(activityToUpdate);
            project.allActivities.push(activityToUpdate);
        }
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

export const getStudentActivityStatus = (studentId: string, activityId: string): ActivityStatus | undefined => {
    const status = mockActivityStatuses.find(as => as.studentId === studentId && as.activityId === activityId);
    if(status && status.totalScore === undefined) {
        const evaluation = getStudentEvaluation(studentId, activityId);
        if (evaluation?.totalScore !== undefined) {
            status.totalScore = evaluation.totalScore;
        }
    }
    return status;
}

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

export const getProjectAggregatedScores = (projectId: string) => {
    const project = getProjectById(projectId);
    if (!project) return null;
    
    const allStudents = getMockStudents(project.adminId, {
      academicYear: project.academicYear,
      session: project.session,
      semester: project.semester
    });

    if (allStudents.length === 0) return { activityScores: [], totalProjectScore: 0 };

    const activityScores = project.activities.map(activity => {
        const evaluations = mockStudentEvaluations.filter(
            e => e.activityId === activity.id && allStudents.some(s => s.id === e.studentId)
        );

        let averageScore = 0;
        if (evaluations.length > 0) {
            const totalScore = evaluations.reduce((sum, e) => sum + (e.totalScore || 0), 0);
            averageScore = totalScore / evaluations.length;
        }

        const weightedScore = (averageScore / 100) * activity.weightage;

        return {
            activityName: activity.name,
            averageScore: averageScore,
            weightage: activity.weightage,
            weightedScore: weightedScore
        };
    });

    const totalProjectScore = activityScores.reduce((sum, a) => sum + a.weightedScore, 0);

    return { activityScores, totalProjectScore };
}

export const getProjectStudentScores = (projectId: string) => {
    const project = getProjectById(projectId);
    if (!project) return null;

    const students = getMockStudents(project.adminId, {
        academicYear: project.academicYear,
        session: project.session,
        semester: project.semester,
    });

    const studentData = students.map(student => {
        let totalProjectScore = 0;
        const activityScores = project.activities.map(activity => {
            const evaluation = getStudentEvaluation(student.id, activity.id);
            const rawScore = evaluation?.totalScore ?? null;
            const weightedScore = rawScore !== null ? (rawScore / 100) * activity.weightage : null;
            
            if (weightedScore !== null) {
                totalProjectScore += weightedScore;
            }

            return {
                activityId: activity.id,
                activityName: activity.name,
                rawScore: rawScore,
                weightedScore: weightedScore,
            };
        });

        return {
            studentId: student.id,
            rollNo: student.rollNo,
            name: student.name,
            activityScores: activityScores,
            totalProjectScore: totalProjectScore,
        };
    });

    return {
        activities: project.activities,
        studentData: studentData,
    };
};
    

    

    

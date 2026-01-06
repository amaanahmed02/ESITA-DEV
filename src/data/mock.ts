
import type { User, Student, Project, Activity, StudentEvaluation, EvaluationLevelId, ActivityStatus, Criteria, SessionType } from '@/types';
import { evaluationLevels, predefinedActivityTemplates } from '@/types';

export { predefinedActivityTemplates };

// --- Data Storage ---
// Helper function to safely get data from localStorage
const loadFromStorage = <T>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') {
        return defaultValue;
    }
    try {
        const storedValue = localStorage.getItem(key);
        return storedValue ? JSON.parse(storedValue) : defaultValue;
    } catch (error) {
        console.error(`Failed to parse ${key} from localStorage`, error);
        return defaultValue;
    }
};

// Helper function to safely save data to localStorage
const saveToStorage = <T>(key: string, value: T) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
    }
};

export let mockUsers: (User & { password?: string })[] = loadFromStorage('mock-users-storage', []);
export let mockStudents: Student[] = loadFromStorage('mock-students-storage', []);
export let mockProjects: Project[] = loadFromStorage('mock-projects-storage', []);
export let mockActivityStatuses: ActivityStatus[] = loadFromStorage('mock-activity-statuses-storage', []);
export let mockStudentEvaluations: StudentEvaluation[] = loadFromStorage('mock-student-evaluations-storage', []);


// --- User Management ---
export const addMockUser = (user: User, password?: string) => {
    if (!mockUsers.some(u => u.email === user.email)) {
        mockUsers.push({ ...user, password });
        saveToStorage('mock-users-storage', mockUsers);
    }
};

export const getUserByEmail = (email: string): (User & { password?: string }) | undefined => {
    return mockUsers.find(u => u.email?.toLowerCase() === email.toLowerCase());
};


// --- Student Management ---
type StudioFilter = { academicYear: string; session: SessionType; semester: string; institution: string; };

export const getMockProjects = (filters: StudioFilter): Project[] => {
    return mockProjects.filter(p =>
        p.institution === filters.institution &&
        p.academicYear === filters.academicYear &&
        p.session === filters.session &&
        p.semester === filters.semester
    );
};

export const getMockStudents = (filters: StudioFilter): Student[] => {
    return mockStudents.filter(s => 
        s.institution === filters.institution &&
        s.academicYear === filters.academicYear &&
        s.session === filters.session &&
        s.semester === filters.semester
    );
}

export const addMockStudent = (studentData: Omit<Student, 'id' | 'institution' | 'academicYear' | 'session' | 'semester'>, filters: StudioFilter) => {
    const newStudent: Student = {
        id: `s${Date.now()}`,
        ...studentData,
        ...filters
    };
    mockStudents.push(newStudent);
    saveToStorage('mock-students-storage', mockStudents);
};

export const addMockStudents = (newStudents: Omit<Student, 'id' | 'institution' | 'academicYear' | 'session' | 'semester'>[], filters: StudioFilter): number => {
  const studioStudents = getMockStudents(filters);
  const existingRollNos = new Set(studioStudents.map(s => s.rollNo.toLowerCase()));
  let addedCount = 0;
  
  newStudents.forEach(newStudent => {
    if (!existingRollNos.has(newStudent.rollNo.toLowerCase())) {
      const studentToAdd: Student = {
        id: `s${Date.now()}${Math.random()}`,
        ...newStudent,
        ...filters,
      };
      mockStudents.push(studentToAdd);
      existingRollNos.add(studentToAdd.rollNo.toLowerCase());
      addedCount++;
    }
  });

  if (addedCount > 0) {
    saveToStorage('mock-students-storage', mockStudents);
  }
  return addedCount;
};

export const removeMockStudent = (studentId: string) => {
  const index = mockStudents.findIndex(s => s.id === studentId);
  if (index > -1) {
    mockStudents.splice(index, 1);
    saveToStorage('mock-students-storage', mockStudents);
  }
};


// --- Project and Activity Management ---
export const addMockProject = (newProjectData: Omit<Project, 'id' | 'activities' | 'allActivities' | 'academicYear' | 'session' | 'semester' | 'institution'>, filters: { academicYear: string; session: SessionType; semester: string; institution: string; }) => {
    const projectId = `p${Date.now()}`;
    const newProject: Project = {
      id: projectId,
      ...newProjectData,
      ...filters,
      activities: [],
      allActivities: [],
    };
    mockProjects.unshift(newProject);
    saveToStorage('mock-projects-storage', mockProjects);
};

export const removeMockProject = (projectId: string) => {
    const projectIndex = mockProjects.findIndex(p => p.id === projectId);
    if(projectIndex !== -1) {
        mockProjects.splice(projectIndex, 1);
        saveToStorage('mock-projects-storage', mockProjects);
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
         if (activityIndex === -1) { // It's a new custom activity
            project.activities.push(activityToUpdate);
            project.allActivities.push(activityToUpdate);
        }
    }
  } else if (action === 'remove') {
    project.activities = project.activities.filter(a => a.id !== activityToUpdate.id);
  } else if (action === 'restore') {
    if (!project.activities.some(a => a.id === activityToUpdate.id)) {
        const allActivitiesIds = project.allActivities.map(a => a.id);
        project.activities.push(activityToUpdate);
        project.activities.sort((a,b) => allActivitiesIds.indexOf(a.id) - allActivitiesIds.indexOf(b.id));
    }
  }
  saveToStorage('mock-projects-storage', mockProjects);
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


// --- Evaluation and Status Management ---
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
    saveToStorage('mock-student-evaluations-storage', mockStudentEvaluations);
    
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
    saveToStorage('mock-activity-statuses-storage', mockActivityStatuses);
};


// --- Aggregation Functions ---
export const getProjectStudentScores = (projectId: string) => {
    const project = getProjectById(projectId);
    if (!project) return null;

    const students = getMockStudents({
        academicYear: project.academicYear,
        session: project.session,
        semester: project.semester,
        institution: project.institution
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
    

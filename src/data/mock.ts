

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

let mockUsers: (User & { password?: string })[] = loadFromStorage('mock-users-storage', [
    // Add a default Admin user if one doesn't exist
    ...(loadFromStorage('mock-users-storage', []) as (User & { password?: string })[]).some(u => u.role === 'Admin') ? [] : [{
        id: 'admin-user',
        name: 'Host Admin',
        email: 'admin@esita.com',
        role: 'Admin',
        password: 'password' // In a real app, this would be securely handled
    }]
]).filter(user => user.email !== 'sabna_p220260ar@nitc.ac.in');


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

export const getMockProjects = (filters: Partial<StudioFilter>, userRole: UserRole): Project[] => {
    // Admin sees all projects that match the academic filters, ignoring institution
    if (userRole === 'Admin') {
        return mockProjects.filter(p =>
            (!filters.academicYear || p.academicYear === filters.academicYear) &&
            (!filters.session || p.session === filters.session) &&
            (!filters.semester || p.semester === filters.semester) &&
            (!filters.institution || p.institution === filters.institution)
        );
    }
    
    // Faculty sees only their institution's projects
    if (!filters.institution || !filters.academicYear || !filters.session || !filters.semester) return [];
    return mockProjects.filter(p =>
        p.institution === filters.institution &&
        p.academicYear === filters.academicYear &&
        p.session === filters.session &&
        p.semester === filters.semester
    );
};

export const getMockStudents = (filters: Partial<StudioFilter>, userRole: UserRole): Student[] => {
    // Admin sees all students that match the academic filters, ignoring institution
    if (userRole === 'Admin') {
         return mockStudents.filter(s => 
            (!filters.academicYear || s.academicYear === filters.academicYear) &&
            (!filters.session || s.session === filters.session) &&
            (!filters.semester || s.semester === filters.semester) &&
            (!filters.institution || s.institution === filters.institution)
        );
    }
    
    // Faculty sees only their institution's students
    if (!filters.institution || !filters.academicYear || !filters.session || !filters.semester) return [];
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
  const studioStudents = getMockStudents(filters, 'Faculty'); // Use faculty role to get institution-specific students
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

export const getAllInstitutions = (): string[] => {
    const institutions = new Set(mockProjects.map(p => p.institution));
    return Array.from(institutions);
};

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
    }, 'Faculty'); // Use faculty role to get institution-specific students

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
    
export const getActivityClassAverages = (activityId: string, studioFilters: StudioFilter) => {
    const activity = getActivityById(activityId);
    const students = getMockStudents(studioFilters, 'Faculty');
    
    if (!activity || students.length === 0 || activity.criteria.length === 0) {
        return null;
    }

    let totalActivityScore = 0;
    const criteriaTotals: Record<string, { totalAchieved: number; count: number }> = {};

    activity.criteria.forEach(c => {
        criteriaTotals[c.id] = { totalAchieved: 0, count: 0 };
    });

    students.forEach(student => {
        const evaluation = getStudentEvaluation(student.id, activityId);
        if (evaluation) {
            totalActivityScore += evaluation.totalScore || 0;

            evaluation.criteriaEvaluations.forEach(critEval => {
                const criterion = activity.criteria.find(c => c.id === critEval.criteriaId);
                if (criterion && criterion.weightage > 0) {
                    const maxScore = Math.max(...evaluationLevels.map(l => l.score));
                    const achievedPercentage = (critEval.score / maxScore) * 100;
                    
                    if (criteriaTotals[critEval.criteriaId]) {
                        criteriaTotals[critEval.criteriaId].totalAchieved += achievedPercentage;
                        criteriaTotals[critEval.criteriaId].count += 1;
                    }
                }
            });
        }
    });

    const evaluatedStudentsCount = mockStudentEvaluations.filter(e => e.activityId === activityId).length;
    const classAverageScore = evaluatedStudentsCount > 0 ? totalActivityScore / evaluatedStudentsCount : 0;
    
    const criteriaAverages = activity.criteria.map(criterion => {
        const total = criteriaTotals[criterion.id];
        const average = total && total.count > 0 ? total.totalAchieved / total.count : 0;
        return {
            name: criterion.text,
            performance: parseFloat(average.toFixed(2)),
        };
    });

    return {
        activityName: activity.name,
        classAverage: parseFloat(classAverageScore.toFixed(2)),
        criteriaAverages: criteriaAverages,
    };
};

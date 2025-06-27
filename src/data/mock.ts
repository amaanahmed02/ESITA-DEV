
import type { User, Student, Project, Activity, Criteria, ActivityStatus, StudentEvaluation, EvaluationLevelId, CriteriaEvaluation } from '@/types';
import { evaluationLevels, predefinedActivityTemplates } from '@/types';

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
  { id: 's001', rollNo: 'CS001', name: 'Alice Wonderland', userId: 'student-001', email: 'student@example.com' },
  { id: 's002', rollNo: 'CS002', name: 'Bob The Builder' },
  { id: 's003', rollNo: 'CS003', name: 'Charlie Brown' },
  { id: 's004', rollNo: 'CS004', name: 'Diana Prince' },
  { id: 's005', rollNo: 'CS005', name: 'Edward Scissorhands' },
];

export const addMockStudent = (user: User) => {
  if (mockStudents.some(s => s.userId === user.id || s.email === user.email)) {
    return;
  }
  const newStudent: Student = {
    id: `s${Date.now()}`,
    rollNo: `GEN${Date.now().toString().slice(-4)}`,
    name: user.name || 'New Student',
    userId: user.id,
    email: user.email,
  };
  mockStudents.push(newStudent);
};

export let mockProjects: Project[] = [
  {
    id: 'p001',
    title: 'SUSTAINABLE RESORT RETREAT',
    description: 'Design an ecologically sustainable resort, enabling students to demonstrate comprehension of site-responsive architecture, landscape design, and hospitality requirements.',
    adminId: 'admin-001',
    activities: [],
  },
  {
    id: 'p002',
    title: 'Urban Renewal Project',
    description: 'Develop a plan for renewing an urban district, focusing on community needs and sustainable development.',
    adminId: 'admin-001',
    activities: [],
  },
];

export let mockActivityStatuses: ActivityStatus[] = [];

export let mockStudentEvaluations: StudentEvaluation[] = [];

export const getProjectById = (projectId: string): Project | undefined => mockProjects.find(p => p.id === projectId);
export const getActivityById = (activityId: string): Activity | undefined => {
    for (const project of mockProjects) {
        const activity = project.activities.find(a => a.id === activityId);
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

export const saveStudentEvaluation = (evaluationData: Omit<StudentEvaluation, 'id'>) => {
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
        mockActivityStatuses[statusIndex].status = 'Completed';
    } else {
         mockActivityStatuses.push({
            studentId: evaluationData.studentId,
            activityId: evaluationData.activityId,
            status: 'Completed'
        });
    }
    
    console.log("Evaluation saved (mock):", mockStudentEvaluations);
};

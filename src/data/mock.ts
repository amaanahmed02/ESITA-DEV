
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

const mockCriteria1: Criteria[] = [
  { id: 'c001', text: 'SITE ANALYSIS & CONTEXTUAL UNDERSTANDING', weightage: 25 },
  { id: 'c002', text: 'SUSTAINABILITY & ENVIRONMENTAL RESPONSIVENESS', weightage: 30 },
  { id: 'c003', text: 'FUNCTIONALITY & SPATIAL ORGANISATION', weightage: 25 },
  { id: 'c004', text: 'PRESENTATION SKILLS', weightage: 20 },
];

const mockActivities1: Activity[] = [
  { id: 'a001', name: 'Literature Review', description: 'Conduct a comprehensive review of existing literature.', criteria: mockCriteria1.slice(0,2) },
  { id: 'a002', name: 'Data Collection', description: 'Collect primary and secondary data relevant to the project.', criteria: [mockCriteria1[1]] },
  { 
    id: 'a003', 
    name: 'Live case study', 
    description: 'Analyze real-world examples and scenarios relevant to sustainable resort design.', 
    criteria: mockCriteria1,
    templateName: 'Live case study'
  },
];

export let mockProjects: Project[] = [
  {
    id: 'p001',
    title: 'SUSTAINABLE RESORT RETREAT',
    description: 'Design an ecologically sustainable resort, enabling students to demonstrate comprehension of site-responsive architecture, landscape design, and hospitality requirements.',
    adminId: 'admin-001',
    activities: mockActivities1,
  },
  {
    id: 'p002',
    title: 'Urban Renewal Project',
    description: 'Develop a plan for renewing an urban district, focusing on community needs and sustainable development.',
    adminId: 'admin-001',
    activities: [
      predefinedActivityTemplates[0],
      predefinedActivityTemplates[3],
      {id: 'a004', name: 'Community Engagement Plan', description: 'Outline strategies for engaging with the local community.', criteria: [mockCriteria1[0], mockCriteria1[3]]}
    ].map((act, index) => ({...act, id: `p2a${index}`, criteria: act.criteria || [] }))
  },
];

export let mockActivityStatuses: ActivityStatus[] = [
  { studentId: 's001', activityId: 'a001', status: 'Completed', averageEvaluationLevelId: 'el2' },
  { studentId: 's001', activityId: 'a002', status: 'Pending' },
  { studentId: 's002', activityId: 'a001', status: 'In Progress' },
  { studentId: 's001', activityId: 'a003', status: 'Completed', averageEvaluationLevelId: 'el1' },
  { studentId: 's002', activityId: 'a003', status: 'Pending' },
  { studentId: 's003', activityId: 'a003', status: 'Completed', averageEvaluationLevelId: 'el3' },
];

export let mockStudentEvaluations: StudentEvaluation[] = [
  {
    id: 'se001',
    studentId: 's001',
    activityId: 'a003', // Live case study
    criteriaEvaluations: [
      { criteriaId: 'c001', evaluationLevelId: 'el1', score: 6 },
      { criteriaId: 'c002', evaluationLevelId: 'el2', score: 5 },
      { criteriaId: 'c003', evaluationLevelId: 'el1', score: 6 },
      { criteriaId: 'c004', evaluationLevelId: 'el2', score: 5 },
    ],
    overallComment: 'Excellent work on site analysis and sustainability aspects. Presentation was clear and engaging.'
  },
   {
    id: 'se002',
    studentId: 's003',
    activityId: 'a003', // Live case study
    criteriaEvaluations: [
      { criteriaId: 'c001', evaluationLevelId: 'el3', score: 4 }, 
      { criteriaId: 'c002', evaluationLevelId: 'el4', score: 3 }, 
      { criteriaId: 'c003', evaluationLevelId: 'el3', score: 4 },
      { criteriaId: 'c004', evaluationLevelId: 'el2', score: 5 },
    ],
    overallComment: 'Good effort overall. Focus more on environmental responsiveness next time.'
  }
];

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

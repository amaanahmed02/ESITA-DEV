
export type UserRole = 'Admin' | 'Student' | 'Faculty';

export interface User {
  id: string; // Firebase UID
  name: string | null; // Firebase displayName
  email: string | null; // Firebase email
  role: UserRole; // App-specific role
  // These fields are app-specific and would typically be stored in a separate user profile DB (e.g., Firestore)
  institution?: string;
  department?: string;
  academicYear?: string;
  semester?: string;
  semesterType?: 'Odd' | 'Even';
}

export interface Student {
  id: string;
  rollNo: string;
  name:string;
  userId?: string; // Link to User if student is also a user
  email?: string | null; // For matching with User object
}

export interface Project {
  id:string;
  title: string;
  description: string;
  adminId: string; // User ID of the admin/faculty who created it
  activities: Activity[];
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  templateName?: string; // e.g., 'Site Analysis'
  criteria: Criteria[];
}

export const evaluationLevels = [
  { id: 'el1', name: 'Exceeds Expectation', description: 'Work is above expected standard, with no changes/improvement required.', score: 6 },
  { id: 'el2', name: 'Commendable', description: 'Work meets high standards with strong clarity and minimal feedback; less than 10% corrections suggested.', score: 5 },
  { id: 'el3', name: 'Satisfactory', description: 'Work is above expected standards, with only few comments and less than 25% corrections.', score: 4 },
  { id: 'el4', name: 'Met Criteria', description: 'Work showcases basic knowledge and understanding, yet more than 50% changes are suggested.', score: 3 },
  { id: 'el5', name: 'Less Satisfactory', description: 'Work is below acceptable standard, with no understanding of concepts and more than 75% corrections.', score: 2 },
  { id: 'el6', name: 'Did not meet Criteria', description: 'Work is unacceptable or was not submitted/presented.', score: 1 },
] as const;


export type EvaluationLevel = (typeof evaluationLevels)[number];
export type EvaluationLevelId = EvaluationLevel['id'];

export interface Criteria {
  id: string;
  text: string;
  weightage: number; // Percentage or points
}

export interface CriteriaEvaluation {
  criteriaId: string;
  evaluationLevelId: EvaluationLevelId;
  score: number;
}

export interface StudentEvaluation {
  id: string;
  studentId: string;
  activityId: string;
  criteriaEvaluations: CriteriaEvaluation[];
  overallComment?: string;
  evaluatorId?: string;
}

export interface ActivityStatus {
  studentId: string;
  activityId: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Submitted' | 'Met Criteria';
  averageEvaluationLevelId?: EvaluationLevelId;
}

// For AddActivityForm AI suggestions
export interface SuggestedDescription {
  description: string;
}

export const predefinedActivityTemplates: (Omit<Activity, 'id'>)[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', criteria: [] },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', criteria: [] },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', criteria: [] },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', criteria: [] },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', criteria: [] },
  { 
      name: 'A3: Observation & Documentation', 
      description: 'Documenting site observations, sketches, user interactions.',
      criteria: [
        { id: 'c-obs', text: 'Observation', weightage: 25 },
        { id: 'c-ske', text: 'Sketches', weightage: 25 },
        { id: 'c-int', text: 'User Interaction', weightage: 25 },
        { id: 'c-doc', text: 'Documentation', weightage: 25 },
      ]
    },
];

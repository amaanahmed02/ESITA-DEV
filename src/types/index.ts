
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
  rawSemesterType?: 'Odd' | 'Even'; // For signup form state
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
  { id: 'el1', name: 'Exceeds Expectation', description: 'Work demonstrates exceptional understanding and application of concepts, going above and beyond requirements.' },
  { id: 'el2', name: 'Commendable', description: 'Work is of high quality, demonstrating strong understanding and thorough application of concepts.' },
  { id: 'el3', name: 'Satisfactory', description: 'Work meets all requirements and demonstrates good understanding of concepts.' },
  { id: 'el4', name: 'Met Criteria', description: 'Work adequately meets the basic requirements of the activity.' },
  { id: 'el5', name: 'Less Satisfactory', description: 'Work shows some deficiencies and does not fully meet all requirements.' },
  { id: 'el6', name: 'Did not meet Criteria', description: 'Work is significantly below expectations and fails to meet most requirements.' },
] as const;

export type EvaluationLevel = (typeof evaluationLevels)[number];
export type EvaluationLevelId = EvaluationLevel['id'];

export interface Criteria {
  id: string;
  text: string;
  weightage: number; // Percentage or points
}

export interface StudentEvaluation {
  id: string;
  studentId: string;
  activityId: string;
  criteriaEvaluations: { criteriaId: string; evaluationLevelId: EvaluationLevelId }[];
  overallComment?: string;
}

export interface ActivityStatus {
  studentId: string;
  activityId: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Submitted';
  averageEvaluationLevelId?: EvaluationLevelId;
}

// For AddActivityForm AI suggestions
export interface SuggestedDescription {
  description: string;
}

export const predefinedActivityTemplates = [
  { name: 'Data collection', description: 'Gathering relevant data for the project.' },
  { name: 'Literature case study', description: 'Conducting an in-depth study of existing literature and case studies.' },
  { name: 'Live case study', description: 'Analyzing real-world examples and scenarios.' },
  { name: 'Site analysis', description: 'Evaluating the project site and its context.' },
  { name: 'Conceptual design and Zoning', description: 'Developing initial design concepts and zoning plans.' },
];

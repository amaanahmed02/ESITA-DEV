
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
  { id: 'el4', name: 'Met Criteria', description: 'Work is up to the required standards with more than half of the expected outcomes satisfied', score: 3 },
  { id: 'el5', name: 'Less Satisfactory', description: 'Work showcases basic knowledge and understanding, yet more than 50% changes are suggested.', score: 2 },
  { id: 'el6', name: 'Did not meet criteria', description: 'Work is below acceptable standard, with no understanding of concepts and more than 75% corrections.', score: 1 },
] as const;


export type EvaluationLevel = (typeof evaluationLevels)[number];
export type EvaluationLevelId = EvaluationLevel['id'];

export interface Criteria {
  id: string;
  text: string; // The main topic, e.g., "SITE ANALYSIS & CONTEXTUAL UNDERSTANDING"
  subText?: string; // The bullet points from the image, formatted as a single string.
  weightage: number;
  levelDescriptions: Partial<Record<EvaluationLevelId, string>>;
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
  status: 'Pending' | 'In Progress' | 'Completed';
  averageEvaluationLevelId?: EvaluationLevelId;
}

export const predefinedActivityTemplates: (Omit<Activity, 'id' | 'criteria'> & {criteria?: Omit<Criteria, 'id'>[]})[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', criteria: [] },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', criteria: [] },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', criteria: [] },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', criteria: [] },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', criteria: [] },
];

export const dataCollectionRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'RELEVANCE & SCOPE OF DATA',
        subText: '-Alignment with project objectives\n-Appropriate scope and boundaries for data collection\n-Inclusion of both quantitative and qualitative data types',
        weightage: 30,
        levelDescriptions: {
            el1: 'Exemplary alignment of data with project goals, demonstrating a sophisticated understanding of relevant data types and scope.',
            el2: 'Data collected is highly relevant and well-scoped, with minor opportunities for broadening or refining the dataset.',
            el3: 'Data is relevant to project goals with a clear scope. Some additional data points could have strengthened the analysis.',
            el4: 'Data collected is generally relevant, but the scope is either too broad or too narrow, limiting its usefulness.',
            el5: 'Data has limited relevance to project objectives, with significant gaps or inclusion of irrelevant information.',
            el6: 'Data collection is unfocused and largely irrelevant to the project goals.'
        }
    },
    {
        text: 'DATA COLLECTION METHODOLOGY',
        subText: '-Clarity and appropriateness of chosen methods (surveys, interviews, observations, etc.)\n-Systematic and ethical execution of data collection\n-Documentation of the data collection process',
        weightage: 40,
        levelDescriptions: {
            el1: 'Methodology is exceptionally clear, systematic, and ethically sound, serving as a model for research design.',
            el2: 'Methodology is clear, appropriate, and well-executed with strong documentation. Minor refinements could enhance rigor.',
            el3: 'The chosen methodology is appropriate and executed effectively. Documentation is good but could be more detailed.',
            el4: 'Methodology is acceptable but lacks detail or systematic execution. Documentation is basic.',
            el5: 'The methodology is flawed or poorly executed, raising concerns about data validity. Documentation is minimal.',
            el6: 'No clear methodology is evident, and the data collection process is not documented.'
        }
    },
    {
        text: 'ORGANIZATION & PRESENTATION OF DATA',
        subText: '-Logical and coherent organization of raw data\n-Clarity and effectiveness of data presentation (tables, charts, summaries)\n-Proper labeling and citation of data sources',
        weightage: 30,
        levelDescriptions: {
            el1: 'Data is impeccably organized and presented with exceptional clarity, significantly enhancing understanding.',
            el2: 'Data is well-organized and presented clearly and effectively. Minor improvements in labeling or visualization could be made.',
            el3: 'Data is organized logically, and presentation is clear. Some visualizations could be more effective.',
            el4: 'Data is organized, but the presentation is basic or occasionally unclear. Labeling and citation are inconsistent.',
            el5: 'Data is poorly organized, making it difficult to interpret. Presentation is unclear or misleading.',
            el6: 'Data is unorganized and presented in a confusing manner with no proper labeling or citation.'
        }
    },
];

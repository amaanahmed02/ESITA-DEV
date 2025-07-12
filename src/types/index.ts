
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
    { id: 'el1', name: 'Exceeds Expectation', description: 'Work is above expected standard, with no changes/improvement required', score: 6 },
    { id: 'el2', name: 'Commendable', description: 'Work meets high standards with strong clarity and minimal feedback; less than 10% corrections suggested', score: 5 },
    { id: 'el3', name: 'Satisfactory', description: 'Work is above expected standards, with only few comments and less than 25% corrections', score: 4 },
    { id: 'el4', name: 'Met Criteria', description: 'Work is upto the required standards with more than half of the expected outcomes satisfied, yet more than 50% changes are suggested', score: 3 },
    { id: 'el5', name: 'Less Satisfactory', description: 'Work showcases basic knowledge and understanding, and more than 75% corrections are suggested', score: 2 },
    { id: 'el6', name: 'Did not meet Criteria', description: 'Work is below acceptable standard, with no understanding of concepts / Not submitted', score: 1 },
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

export const literatureCaseStudyRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Case Relevance',
        subText: '- Appropriateness of selected case(s) to studio theme.\n- Typology and scale match.\n- Cultural/contextual similarity.',
        weightage: 20,
        levelDescriptions: {
            el1: 'Selection is exemplary and perfectly aligns with the studio theme. Demonstrates a unique and innovative approach in case selection.',
            el2: 'Case selection is strong, with only minor alignment issues. Shows creativity in aligning the case with the studio theme.',
            el3: 'Case selection aligns well, needing only minor improvements to fully meet theme requirements.',
            el4: 'Basic requirements are met and there is potential for refinement in alignment to the studio theme.',
            el5: 'Understanding of the theme is evident, but lacks consistent alignment. Displays typical choices without innovative thinking.',
            el6: 'Selection fails to align with the theme or is not submitted, lacking creativity and depth.'
        }
    },
    {
        text: 'Analytical Depth',
        subText: '- Form and spatial analysis.\n- Material and construction systems.\n- Cultural and functional performance.',
        weightage: 45,
        levelDescriptions: {
            el1: 'Demonstrates a deep and comprehensive analysis, reflecting broad and insightful understanding of architectural concepts. Engages with complex ideas critically.',
            el2: 'Analysis is robust, with minor areas needing further depth to fully exploit insights. Shows a developed understanding with critical engagement.',
            el3: 'Provides a substantial analysis, although some areas need further exploration. Utilizes theory and practice adequately.',
            el4: 'Basic analysis present, fulfilling more than half of the stated outcomes. Needs deeper engagement with the concepts.',
            el5: 'Analysis is limited, demonstrating only a surface understanding of concepts. Greater depth and insight are needed.',
            el6: 'Little to no analysis present, showing limited or no understanding of architectural principles.'
        }
    },
    {
        text: 'Comparative Reflection',
        subText: "- Relevance to student's design.\n- Application of lessons learned.\n- Critical reflection.",
        weightage: 20,
        levelDescriptions: {
            el1: 'Exceptional in linking insights from cases to personal design intentions, demonstrating innovative thinking.',
            el2: 'Strong linkage that provides meaningful connections with minor areas for improvement. Reflects on personal design intentions effectively.',
            el3: 'Good linkage, substantial areas for improvement, but connections are generally clear and relevant.',
            el4: 'Basic connections drawn, majority direct or apparent, meeting minimum reflection requirements.',
            el5: 'Limited and often unclear attempts to connect insights to design intentions, minimal reflective depth.',
            el6: 'Provides no or very poor linkage to design intentions; lacks insight and reflective thought.'
        }
    },
    {
        text: 'Presentation Skills',
        subText: '- Clarity & Hierarchy of Information.\n- Graphic Representation & Visual Appeal.\n- Verbal & Written Communication.\n- Technical Drawings & Documentation.',
        weightage: 15,
        levelDescriptions: {
            el1: 'Articulation and presentation are exceptionally coherent, confident, and highly engaging. Demonstrates mastery in oral and written communication using sophisticated architectural vocabulary extensively and accurately.',
            el2: 'Strong articulation and presentation with minor coherence issues. Displays competent use of architectural vocabulary. Engages audience effectively.',
            el3: 'Good articulation and presentation with areas needing improvement in coherence and engagement. Needs better structure and vocabulary.',
            el4: 'Meets basic standards for articulation and presentation but requires significant refinement in clarity and audience interaction.',
            el5: 'Basic articulation and presentation show limited quality and understanding of architectural vernacular. Greater clarity needed. Limited engagement.',
            el6: 'Articulation and presentation are incoherent, lack confidence, or are absent. Fails to engage or communicate effectively with the audience using architectural terminology.'
        }
    }
];

export const dataCollectionRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Site Context & Layout',
        subText: '- Site orientation and shape\n- Natural features and landscaping\n- Spatial relationships of surrounding context',
        weightage: 15,
        levelDescriptions: {
            el1: 'Complete integration with surrounding context, innovative design that maximizes use of space',
            el2: 'Appropriately considers the surrounding context, coherent layout with minimal improvements needed',
            el3: 'Considers context, layout is logically organised but with room for enhancement',
            el4: 'Basic understanding of context, layout lacks coherence, needs significant modification',
            el5: 'Limited understanding of site context, layout is confusing and lacks purpose',
            el6: 'Fails to consider site context, disorganised layout'
        }
    },
    {
        text: 'Circulation & Connectivity',
        subText: '- Road network hierarchy\n- Site access & drop-off zones\n- Parking layout\n- Horizontal & vertical building circulation\n- Universal accessibility',
        weightage: 20,
        levelDescriptions: {
            el1: 'Seamless and intuitive, promotes accessibility and user-flow',
            el2: 'Good connectivity with minor adjustments needed for better accessibility',
            el3: 'Solid understanding of circulation but changes needed for improved connectivity',
            el4: 'Meets basic criteria but requires rethinking of circulation patterns',
            el5: 'Poor connectivity, lacks consideration of user-flow or access',
            el6: 'Inadequate connectivity and circulation, fails to cater to user needs'
        }
    },
    {
        text: 'Services & Infrastructure',
        subText: '- Water supply & stormwater drainage\n- Wastewater and solid waste management\n- Electrical systems, HVAC layout\n- Fire safety measures\n- Service entry/exit and back-of-house logic',
        weightage: 20,
        levelDescriptions: {
            el1: 'Highly efficient, environmentally sustainable, and well-integrated services',
            el2: 'Integrated services with minor areas for improvement in sustainability',
            el3: 'Services adequately integrated, but efficiency lacks',
            el4: 'Basic integration of services, needs major efficiency improvements',
            el5: 'Poor integration, services do not support infrastructure needs',
            el6: 'Services and infrastructure poorly considered or absent'
        }
    },
    {
        text: 'Functional Zoning',
        subText: '- Restaurant & kitchen areas\n- Guest accommodations / residential quarters\n- Convention halls, exhibition halls\n- Office & storage spaces\n- Signage systems',
        weightage: 20,
        levelDescriptions: {
            el1: 'Exceptionally well-zoned, optimises functionality and user experience',
            el2: 'Effective zoning with minor improvements possible',
            el3: 'Zoning largely effective but lacks optimisation',
            el4: 'Meets basic zoning requirements but needs reconsideration',
            el5: 'Zoning is ineffective, impacts functionality negatively',
            el6: 'Zoning criteria not met, no logical organisation'
        }
    },
    {
        text: 'Structural & Spatial Planning',
        subText: '- Structural grid layout (esp. for large spans)\n- Modularity and span considerations\n- Building footprint & height patterns',
        weightage: 15,
        levelDescriptions: {
            el1: 'Structural creativity with innovative spatial organisation',
            el2: 'Strong planning with minor structural issues',
            el3: 'Spatial planning is solid but lacks impactful structure',
            el4: 'Basic structural understanding but needs significant spatial improvements',
            el5: 'Minimal structural innovation and spatial coherence',
            el6: 'Lacks structural understanding and spatial planning'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '- Clarity & Hierarchy of Information.\n- Graphic Representation & Visual Appeal.\n- Verbal & Written Communication.\n- Technical Drawings & Documentation.',
        weightage: 10,
        levelDescriptions: {
            el1: 'Articulation and presentation are exceptionally coherent, confident, and highly engaging. Demonstrates mastery in oral and written communication using sophisticated architectural vocabulary extensively and accurately.',
            el2: 'Strong articulation and presentation with minor coherence issues. Displays competent use of architectural vocabulary. Engages audience effectively.',
            el3: 'Good articulation and presentation with areas needing improvement in coherence and engagement. Needs better structure and vocabulary.',
            el4: 'Meets basic standards for articulation and presentation but requires significant refinement in clarity and audience interaction.',
            el5: 'Basic articulation and presentation show limited quality and understanding of architectural vernacular. Greater clarity needed. Limited engagement.',
            el6: 'Articulation and presentation are incoherent, lack confidence, or are absent. Fails to engage or communicate effectively with the audience using architectural terminology.'
        }
    }
];

export const predefinedActivityTemplates: (Omit<Activity, 'id' | 'criteria'> & {criteria?: Omit<Criteria, 'id'>[]})[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', criteria: dataCollectionRubric },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', criteria: literatureCaseStudyRubric },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', criteria: [] },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', criteria: [] },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', criteria: [] },
];

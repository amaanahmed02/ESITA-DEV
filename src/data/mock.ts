
import type { User, Student, Project, Activity, Criteria, ActivityStatus, StudentEvaluation, EvaluationLevelId, CriteriaEvaluation } from '@/types';
import { evaluationLevels } from '@/types';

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
    // If a student record linked to the user already exists, do nothing.
    // Find an existing student record by email if userId is not present
     const existingStudent = mockStudents.find(s => s.email === user.email);
     if (existingStudent && !existingStudent.userId) {
        // If we found a student by email that doesn't have a userId, link them.
        existingStudent.userId = user.id;
     }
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

export const removeMockStudent = (studentId: string) => {
  const index = mockStudents.findIndex(s => s.id === studentId);
  if (index > -1) {
    mockStudents.splice(index, 1);
  }
};

export let mockProjects: Project[] = [
  {
    id: 'p001',
    title: 'SUSTAINABLE RESORT RETREAT',
    description: 'Design an ecologically sustainable resort, enabling students to demonstrate comprehension of site-responsive architecture, landscape design, and hospitality requirements.',
    adminId: 'admin-001',
    activities: [
      {
        id: 'activity-data-collection-01',
        name: 'Data Collection',
        description: 'Gathering relevant data for the project.',
        templateName: 'Data Collection',
        criteria: [
            {
                id: 'dc-crit-1',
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
                id: 'dc-crit-2',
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
                id: 'dc-crit-3',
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
                id: 'dc-crit-4',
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
                id: 'dc-crit-5',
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
                id: 'dc-crit-6',
                text: 'PRESENTATION SKILLS',
                subText: '-Clarity & Hierarchy of Information.\n-Graphic Representation & Visual Appeal.\n-Verbal & Written Communication.\n-Technical Drawings & Documentation.',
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
        ],
      }
    ],
  },
];

export let mockActivityStatuses: ActivityStatus[] = [];

export let mockStudentEvaluations: StudentEvaluation[] = [];

// --- Data Manipulation Functions ---
export const updateProjectInMock = (projectId: string, updatedActivity: Activity) => {
  const projectIndex = mockProjects.findIndex(p => p.id === projectId);
  if (projectIndex > -1) {
    const activityIndex = mockProjects[projectIndex].activities.findIndex(a => a.id === updatedActivity.id);
    if (activityIndex > -1) {
      mockProjects[projectIndex].activities[activityIndex] = updatedActivity;
    }
    console.log("Mock project data updated:", mockProjects[projectIndex]);
  }
};


// --- Data Retrieval Functions ---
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
    
    // Also update student status
    const statusIndex = mockActivityStatuses.findIndex(
        s => s.studentId === evaluationData.studentId && s.activityId === evaluationData.activityId
    );

    if(statusIndex > -1) {
        mockActivityStatuses[statusIndex].status = status;
    } else {
         mockActivityStatuses.push({
            studentId: evaluationData.studentId,
            activityId: evaluationData.activityId,
            status: status
        });
    }
    
    console.log("Evaluation saved (mock):", mockStudentEvaluations);
};


// --- Pre-defined Rubric Data ---
export const liveCaseStudyRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'SITE ANALYSIS & CONTEXTUAL UNDERSTANDING',
        subText: '-Environmental & Climatic Response: Understanding of climate, topography, vegetation, and hydrology, and their impact on design.\n-Cultural & Socioeconomic Context: Awareness of local traditions, lifestyles, and socio-economic factors influencing resort design.\n-Spatial & Visual Connectivity: Consideration of views, access points, and relationship with the surroundings.\n-Site Constraints & Opportunities: Identification of site challenges (e.g., legal restrictions, natural hazards) and potential advantages for design.',
        weightage: 20,
        levelDescriptions: {
            el1: 'Demonstrates a deep understanding of site constraints, climate, topography, and socio-cultural aspects, integrating them seamlessly into the design.',
            el2: 'Demonstrates clear understanding of key site factors with strong analysis; minor elaboration or integration refinement needed.',
            el3: 'Shows good site analysis with relevant data, though some aspects could be explored further.',
            el4: 'Basic site analysis covered, but lacking depth in climate, cultural, or environmental aspects.',
            el5: 'Limited analysis with major gaps in understanding the site\'s context.',
            el6: 'No meaningful site analysis or contextual integration present.'
        }
    },
    {
        text: 'SUSTAINABILITY & ENVIRONMENTAL RESPONSIVENESS',
        subText: '-Passive Design Strategies: Use of natural light, ventilation, shading, and other passive techniques.\n-Water & Waste Management: Integration of rainwater harvesting, greywater recycling, and solid waste disposal methods.\n-Material Selection & Lifecycle Considerations: Use of eco-friendly, locally available, and low-carbon materials.\n-Energy Efficiency & Carbon Footprint: Implementation of renewable energy sources and energy-efficient systems.',
        weightage: 40,
        levelDescriptions: {
            el1: 'Integrates passive strategies, renewable energy, water conservation, and eco-sensitive design at an advanced level.',
            el2: 'Applies sustainability measures with clarity and consistency; opportunities for deeper innovation remain.',
            el3: 'Demonstrates good use of sustainable strategies, but could enhance efficiency of integration.',
            el4: 'Basic sustainability aspects covered, but lacks a comprehensive approach.',
            el5: 'Sustainability elements present but poorly implemented or justified.',
            el6: 'Lacks any environmental consideration in design.'
        }
    },
    {
        text: 'FUNCTIONALITY & SPATIAL ORGANISATION',
        subText: '-Zoning & Space Planning: Logical arrangement of public, semi-public, and private spaces.\n-Circulation & Accessibility: Efficient movement patterns for guests, staff, and service areas, including accessibility provisions.\n-User Experience & Comfort: Consideration of privacy, interaction with nature, and guest convenience.\n-Operational Efficiency: Optimization of back-of-house functions like housekeeping, kitchens, and maintenance areas.',
        weightage: 15,
        levelDescriptions: {
            el1: 'Demonstrates an advanced understanding of zoning, circulation, and user needs, creating a well-balanced and efficient layout.',
            el2: 'Layout is functionally sound with clear logic and spatial coherence; refinement in flow or hierarchy may be needed.',
            el3: 'Good functional planning with logical organization, though minor improvements needed.',
            el4: 'Meets functional requirements but lacks refinement in circulation or zoning.',
            el5: 'Poor organization of spaces, with evident usability issues.',
            el6: 'No clear zoning or functional organization, leading to confusion.'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '-Clarity & Hierarchy of Information\n-Graphic Representation & Visual Appeal\n-Verbal & Written Communication\n-Technical Drawings & Documentation',
        weightage: 10,
        levelDescriptions: {
            el1: 'Highly professional visual and verbal presentation with clarity, logical flow, and engaging storytelling.',
            el2: 'Clear, confident, and visually appealing presentation with small refinements needed for maximum impact.',
            el3: 'Clear and well-organized, with minor improvements needed in hierarchy or clarity.',
            el4: 'Covers key points but lacks refinement in communication style.',
            el5: 'Presentation is unclear or lacks cohesion, making comprehension difficult.',
            el6: 'Poorly presented, with little effort to communicate ideas effectively.'
        }
    }
];

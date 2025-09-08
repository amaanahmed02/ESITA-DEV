
import type { User, Student, Project, Activity, StudentEvaluation, EvaluationLevelId, ActivityStatus, Criteria } from '@/types';
import { evaluationLevels, dataCollectionRubric as oldDataCollectionRubric, predefinedActivityTemplates as oldPredefinedActivityTemplates, siteAnalysisRubric as oldSiteAnalysisRubric, conceptualDesignRubric, liveCaseStudyRubric, designRubric } from '@/types';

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

// Updated Data Collection Rubric
const dataCollectionRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Site Context & Layout',
        subText: '- Site orientation and shape\n- Natural features and landscaping\n- Spatial relationships of surrounding context',
        weightage: 15,
        bloomsLevel: 'Analyze / Apply',
        levelDescriptions: {
            el1: 'Layout responds seamlessly to orientation, shape, and surroundings. Natural features are used creatively, producing a context-sensitive and well-balanced design.',
            el2: 'Layout reflects strong understanding of site context with logical organization; only minor refinements needed.',
            el3: 'Layout considers context reasonably, but relationships between site and built form feel generic.',
            el4: 'Layout addresses context in a basic way; coherence is weak and major reworking is required.',
            el5: 'Limited understanding of context; design feels disconnected and confusing.',
            el6: 'Context ignored; layout is incoherent, arbitrary, or missing.'
        }
    },
    {
        text: 'Circulation & Connectivity',
        subText: '- Road network hierarchy\n- Site access & drop-off zones\n- Parking layout\n- Horizontal & vertical building circulation\n- Universal accessibility',
        weightage: 20,
        bloomsLevel: 'Apply / Analyze',
        levelDescriptions: {
            el1: 'Circulation flows intuitively, with clear hierarchy and seamless accessibility across all levels; supports comfort and wayfinding.',
            el2: 'Circulation and connectivity are logical with good accessibility; minor adjustments needed for efficiency.',
            el3: 'Circulation is functional but has inefficiencies; accessibility addressed partly.',
            el4: 'Circulation is clumsy but minimally works; accessibility or flow is weakly handled.',
            el5: 'Poor connectivity with noticeable barriers; user flow is disrupted.',
            el6: 'Circulation absent, ineffective, or disregards accessibility.'
        }
    },
    {
        text: 'Services & Infrastructure',
        subText: '- Water supply & stormwater drainage\n- Wastewater and solid waste management\n- Electrical systems, HVAC layout\n- Fire safety measures\n- Service entry/exit and back-of-house logic',
        weightage: 20,
        bloomsLevel: 'Apply / Evaluate',
        levelDescriptions: {
            el1: 'Services are efficiently integrated, sustainable, and enhance the overall design (water, waste, electrical, HVAC, fire safety all logically coordinated).',
            el2: 'Services are well-planned and integrated; improvements possible in sustainability or coordination.',
            el3: 'Services are present and functional but lack depth in efficiency or optimization.',
            el4: 'Services exist but are fragmented or inconsistently applied.',
            el5: 'Services are weakly planned; infrastructure gaps are obvious.',
            el6: 'Services absent or irrelevant to design needs.'
        }
    },
    {
        text: 'Functional Zoning',
        subText: '- Restaurant & kitchen areas\n- Guest accommodations / residential quarters\n- Convention halls, exhibition halls\n- Office & storage spaces\n- Signage systems',
        weightage: 20,
        bloomsLevel: 'Apply / Analyze',
        levelDescriptions: {
            el1: 'Zoning is exemplary, creating functional, user-friendly, and well-related spaces that maximize usability.',
            el2: 'Zoning is effective, with functions logically arranged and mostly efficient.',
            el3: 'Zoning works but misses chances to optimize flow or relationships.',
            el4: 'Zoning barely meets minimum requirements; feels forced or awkward.',
            el5: 'Zoning undermines usability and negatively impacts function.',
            el6: 'No zoning logic; spaces appear random or missing.'
        }
    },
    {
        text: 'Structural & Spatial Planning',
        subText: '- Structural grid layout (esp. for large spans)\n- Modularity and span considerations\n- Building footprint & height patterns',
        weightage: 15,
        bloomsLevel: 'Analyze / Create',
        levelDescriptions: {
            el1: 'Structural system is creative, modular, and efficient, spatial planning enhances usability and provides strong experiential quality.',
            el2: 'Structural and spatial planning are solid, functional, and refined, requiring only minor adjustments.',
            el3: 'Structural grid and planning are adequate but conventional; lacks creativity.',
            el4: 'Planning reflects basic structural understanding but requires major improvements.',
            el5: 'Minimal structural clarity; spatial organization weak or inconsistent.',
            el6: 'No structural or spatial logic; design incoherent.'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '-Clarity & Hierarchy of Information.\n-Graphic Representation & Visual Appeal.\n-Verbal & Written Communication.\n-Technical Drawings & Documentation.',
        weightage: 10,
        bloomsLevel: 'Understand / Create / Apply',
        levelDescriptions: {
            el1: 'Presentation is professional, polished, and engaging; visuals are compelling, drawings precise, communication clear and confident.',
            el2: 'Presentation is clear and well-structured, with effective visuals and communication; only small refinements needed.',
            el3: 'Presentation communicates essentials but lacks polish; visuals or articulation need improvement.',
            el4: 'Presentation covers basics but is weak in clarity, completeness, or audience engagement.',
            el5: 'Presentation is unclear or incomplete in multiple areas, making design hard to follow.',
            el6: 'Presentation absent, incoherent, or fails to communicate design intent.'
        }
    }
];

const literatureCaseStudyRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Case Relevance',
        subText: '- Appropriateness of selected case(s) to studio theme.\n- Typology and scale match.\n- Cultural/contextual similarity.',
        weightage: 20,
        bloomsLevel: 'Remember / Understand',
        levelDescriptions: {
            el1: 'Case selection is exemplary, directly aligning with the studio theme and typology; demonstrates originality and strong contextual match.',
            el2: 'Case selected aligns well with studio needs, with only minor issues; shows thoughtful choice and creativity.',
            el3: 'Case is relevant overall, though improvements in scale, theme, or context would strengthen alignment.',
            el4: 'Case meets minimum requirements but feels generic or loosely tied to studio objectives.',
            el5: 'Selection shows weak understanding of theme; choices feel conventional and lack innovation.',
            el6: 'Case irrelevant to studio theme or not submitted; no evidence of thoughtful selection.'
        }
    },
    {
        text: 'Analytical Depth',
        subText: '- Form and spatial analysis.\n- Material and construction systems.\n- Cultural and functional performance.',
        weightage: 45,
        bloomsLevel: 'Analyze / Evaluate',
        levelDescriptions: {
            el1: 'Analysis is comprehensive and insightful, covering form, space, materials, construction, and performance in depth; demonstrates critical thinking.',
            el2: 'Analysis is strong with developed understanding; a few areas could benefit from deeper exploration.',
            el3: 'Analysis covers major aspects and shows understanding, but engagement with theory and practice is limited.',
            el4: 'Analysis fulfills basic expectations but remains surface-level; significant depth is missing.',
            el5: 'Analysis is minimal, showing only partial or fragmented understanding of concepts.',
            el6: 'No meaningful analysis; demonstrates little or no grasp of architectural principles.'
        }
    },
    {
        text: 'Comparative Reflection',
        subText: "- Relevance to student's design.\n- Application of lessons learned.\n- Critical reflection.",
        weightage: 20,
        bloomsLevel: 'Apply / Evaluate',
        levelDescriptions: {
            el1: 'Connections between case study and personal design are exceptional; reflections are innovative, deeply critical, and clearly influence design thinking.',
            el2: 'Strong linkage drawn between case study insights and design; meaningful connections, with only minor areas to strengthen.',
            el3: 'Reflection is adequate; personal design intentions are addressed with some relevant links.',
            el4: 'Reflection exists but lacks depth, connections to design are basic or mechanical.',
            el5: 'Reflection is weak, with unclear or forced connections to design intentions.',
            el6: 'No reflection or irrelevant to design; no attempt to link learning to personal work.'
        }
    },
    {
        text: 'Presentation Skills',
        subText: '-Clarity & Hierarchy of Information.\n-Graphic Representation & Visual Appeal.\n-Verbal & Written Communication.\n-Technical Drawings & Documentation.',
        weightage: 15,
        bloomsLevel: 'Understand / Create / Apply',
        levelDescriptions: {
            el1: 'Presentation is professional, polished, and highly engaging, information flows logically, visuals are compelling, drawings precise, and communication confident.',
            el2: 'Presentation is clear and effective, with strong visuals and documentation; only small refinements needed.',
            el3: 'Presentation communicates essentials but lacks polish; structure, visuals, or articulation need improvement.',
            el4: 'Presentation covers minimum requirements but struggles with clarity, completeness, or audience engagement.',
            el5: 'Presentation is unclear or incomplete in multiple areas, making it hard to follow.',
            el6: 'Presentation incoherent, absent, or fails to communicate intent effectively.'
        }
    }
];

const siteAnalysisRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Geographical & Physical Documentation',
        subText: "The process of surveying a site's location, orientation, boundaries, topography, vegetation, water bodies, circulation paths, built structures, and open spaces to develop a layered understanding of the site's physical character.",
        weightage: 20,
        bloomsLevel: 'Remember / Understand',
        levelDescriptions: {
            el1: "Comprehensive documentation of topography, vegetation, circulation, and boundaries with layered clarity.",
            el2: 'Detailed documentation with only minor gaps.',
            el3: 'Adequate coverage of site features but lacks depth.',
            el4: 'Basic attempt at documentation with significant gaps.',
            el5: 'Limited or incomplete site documentation.',
            el6: 'No documentation or not submitted.'
        }
    },
    {
        text: 'Climatic & Environmental Response',
        subText: 'Involves the study and analysis of sun paths, wind directions, rainfall, humidity, natural drainage, and vegetation to optimize design for natural ventilation, daylighting, shading, and thermal comfort.',
        weightage: 10,
        bloomsLevel: 'Apply / Analyze',
        levelDescriptions: {
            el1: 'Thorough analysis of sun, wind, rainfall, and natural systems, optimized for design.',
            el2: 'Strong analysis with minor areas needing improvement.',
            el3: 'Adequate study but lacks depth in environmental response.',
            el4: 'Basic attempt with limited application of climate factors.',
            el5: 'Insufficient or superficial consideration of climate factors.',
            el6: 'No consideration of climate/environmental response.'
        }
    },
    {
        text: 'Cultural & Social Context',
        subText: 'Encompasses understanding user behavior, community patterns, local traditions, daily rhythms, and other culturally significant features that can influence design use and spatial hierarchy.',
        weightage: 10,
        bloomsLevel: 'Understand / Apply',
        levelDescriptions: {
            el1: 'Deep integration of cultural, social, and community factors into design.',
            el2: 'Strong awareness of cultural context with minor gaps in application.',
            el3: 'Basic understanding of cultural context; limited integration.',
            el4: 'Minimal recognition of cultural/social aspects.',
            el5: 'Limited awareness of cultural/social context.',
            el6: 'No integration of cultural/social context.'
        }
    },
    {
        text: 'Infrastructure & Services',
        subText: 'Involves analyzing access roads, parking, utilities, water and sewage systems, power lines, service entries, and proximity to essential facilities.',
        weightage: 10,
        bloomsLevel: 'Apply / Analyze',
        levelDescriptions: {
            el1: 'Comprehensive and innovative analysis of site infrastructure and services.',
            el2: 'Effective analysis with only minor gaps.',
            el3: 'Adequate coverage of infrastructure; some aspects missing.',
            el4: 'Basic identification with major gaps.',
            el5: 'Weak analysis of infrastructure with limited understanding.',
            el6: 'No analysis of infrastructure or not submitted.'
        }
    },
    {
        text: 'Site Challenges & Constraints',
        subText: 'Recognizes legal, topographical, or environmental issues such as slope instability, flooding, poor soil conditions, or noise pollution, and how to strategize mitigation measures.',
        weightage: 20,
        bloomsLevel: 'Analyze / Evaluate',
        levelDescriptions: {
            el1: 'Comprehensive identification and innovative strategies for constraints.',
            el2: 'Strong identification of constraints with effective mitigation strategies.',
            el3: 'Reasonable identification but partial solutions.',
            el4: 'Basic identification of challenges; minimal strategies.',
            el5: 'Limited recognition of constraints; weak strategies.',
            el6: 'No identification or strategies for challenges.'
        }
    },
    {
        text: 'Opportunities & Potentials',
        subText: 'Highlights beneficial site features like scenic views, natural buffers, potential for passive design, community integration, or future expansion possibilities.',
        weightage: 20,
        bloomsLevel: 'Apply / Create',
        levelDescriptions: {
            el1: 'Exceptional recognition of site potentials with creative integration into design.',
            el2: 'Strong recognition of potentials with minor refinement needed.',
            el3: 'Adequate recognition but lacks innovative integration.',
            el4: 'Basic attempt to note site potentials; limited use.',
            el5: 'Limited identification of site potentials.',
            el6: 'No recognition or integration of site opportunities.'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '-Clarity & Hierarchy of Information.\n-Graphic Representation & Visual Appeal.\n-Verbal & Written Communication.\n-Technical Drawings & Documentation.',
        weightage: 10,
        bloomsLevel: 'Understand / Apply / Create',
        levelDescriptions: {
            el1: 'Presentation is professional, clear, and engaging; visuals, drawings, and communication precise and confident.',
            el2: 'Presentation is strong overall with minor refinements needed.',
            el3: 'Presentation communicates essentials but lacks polish and engagement.',
            el4: 'Meets basic requirements but struggles with clarity and coherence.',
            el5: 'Presentation incomplete or unclear in multiple areas.',
            el6: 'Presentation incoherent, absent, or fails to communicate intent.'
        }
    }
];


// Update the predefined templates to use the new rubric
const predefinedActivityTemplates: (Omit<Activity, 'id' | 'criteria'> & {criteria?: Omit<Criteria, 'id'>[]})[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', criteria: dataCollectionRubric },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', criteria: literatureCaseStudyRubric },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', criteria: siteAnalysisRubric },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', criteria: conceptualDesignRubric },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', criteria: liveCaseStudyRubric },
  { name: 'Design', description: 'Developing the final design submission.', criteria: designRubric },
];


export let mockProjects: Project[] = [
  {
    id: 'p001',
    title: 'SUSTAINABLE RESORT RETREAT',
    description: 'Design an ecologically sustainable resort, enabling students to demonstrate comprehension of site-responsive architecture, landscape design, and hospitality requirements.',
    adminId: 'admin-001',
    activities: predefinedActivityTemplates.map(template => ({
        id: `a-initial-${template.name.replace(/\s+/g, '-')}`,
        name: template.name,
        description: template.description,
        templateName: template.name,
        criteria: (template.criteria || []).map(crit => ({
            ...crit,
            id: `c-initial-${template.name.replace(/\s+/g, '-')}-${Math.random()}`,
            levelDescriptions: crit.levelDescriptions || {}
        })),
    })),
  },
];

export let mockActivityStatuses: ActivityStatus[] = [];

export let mockStudentEvaluations: StudentEvaluation[] = [];

// --- Data Manipulation Functions ---

export const addMockProject = (newProjectData: Omit<Project, 'id' | 'adminId' | 'activities'>, adminId: string) => {
    const allActivities: Activity[] = predefinedActivityTemplates.map(template => ({
      id: `a${Date.now()}-${template.name.replace(/\s+/g, '-')}`,
      name: template.name,
      description: template.description,
      templateName: template.name,
      criteria: (template.criteria || []).map(crit => ({
          ...crit,
          id: `c${Date.now()}-${template.name.replace(/\s+/g, '-')}-${Math.random()}`,
          levelDescriptions: crit.levelDescriptions || {}
      })),
  }));

  const newProject: Project = {
    id: `p${Date.now()}`,
    ...newProjectData,
    adminId: adminId,
    activities: allActivities,
  };

  mockProjects.unshift(newProject);
};


// This function is now the single source of truth for modifying activities.
export const updateProjectActivity = (projectId: string, activityToUpdate: Activity, action: 'add' | 'update' | 'remove') => {
  const projectIndex = mockProjects.findIndex(p => p.id === projectId);
  if (projectIndex === -1) {
    console.error("Project not found for update:", projectId);
    return;
  }

  const project = mockProjects[projectIndex];
  
  if (action === 'add') {
    // Prevent adding duplicates if somehow attempted
    if (!project.activities.some(a => a.id === activityToUpdate.id)) {
        project.activities.push(activityToUpdate);
    }
  } else if (action === 'update') {
    const activityIndex = project.activities.findIndex(a => a.id === activityToUpdate.id);
    if (activityIndex > -1) {
      // Replace the old activity with the updated one
      project.activities[activityIndex] = activityToUpdate;
    } else {
      console.error("Activity to update not found:", activityToUpdate.id);
    }
  } else if (action === 'remove') {
    project.activities = project.activities.filter(a => a.id !== activityToUpdate.id);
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




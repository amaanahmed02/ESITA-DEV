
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
    { id: 'el1', name: 'Exceeds Expectation', description: 'Work is above expected standard, with no changes/improvement required', score: 5 },
    { id: 'el2', name: 'Commendable', description: 'Work meets high standards with strong clarity and minimal feedback; less than 10% corrections suggested', score: 4 },
    { id: 'el3', name: 'Satisfactory', description: 'Work is above expected standards, with only few comments and less than 25% corrections', score: 3 },
    { id: 'el4', name: 'Met Criteria', description: 'Work is upto the required standards with more than half of the expected outcomes satisfied, yet more than 50% changes are suggested', score: 2 },
    { id: 'el5', name: 'Less Satisfactory', description: 'Work showcases basic knowledge and understanding, yet more than 75% corrections are suggested', score: 1 },
    { id: 'el6', name: 'Did not meet Criteria', description: 'Work is unacceptable or was not submitted/presented', score: 0 },
] as const;


export type EvaluationLevel = (typeof evaluationLevels)[number];
export type EvaluationLevelId = EvaluationLevel['id'];

export interface Criteria {
  id: string;
  text: string; // The main topic, e.g., "SITE ANALYSIS & CONTEXTUAL UNDERSTANDING"
  subText?: string; // The bullet points from the image, formatted as a single string.
  weightage: number;
  levelDescriptions: Partial<Record<EvaluationLevelId, string>>;
  bloomsLevel?: string;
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
  totalScore?: number; // Added to store the calculated score
}

export interface ActivityStatus {
  studentId: string;
  activityId: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  averageEvaluationLevelId?: EvaluationLevelId;
  totalScore?: number; // Added to store the score for display elsewhere
}

export const literatureCaseStudyRubric: Omit<Criteria, 'id'>[] = [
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

export const dataCollectionRubric: Omit<Criteria, 'id'>[] = [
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

export const siteAnalysisRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Geographical & Physical Documentation',
        subText: "The process of surveying a site's location, orientation, boundaries, topography, vegetation, water bodies, circulation paths, built structures, and open spaces to develop a layered understanding of the site's physical character.",
        weightage: 20,
        bloomsLevel: 'Remembering',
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
        bloomsLevel: 'Understanding',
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
        bloomsLevel: 'Applying',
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
        bloomsLevel: 'Analyzing',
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
        bloomsLevel: 'Evaluating',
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
        bloomsLevel: 'Creating',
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
        bloomsLevel: 'Creating',
        levelDescriptions: {
            el1: 'Presentation is professional, clear, and engaging, visuals, drawings, and communication precise and confident.',
            el2: 'Presentation is strong overall with minor refinements needed.',
            el3: 'Presentation communicates essentials but lacks polish and engagement.',
            el4: 'Meets basic requirements but struggles with clarity and coherence.',
            el5: 'Presentation incomplete or unclear in multiple areas.',
            el6: 'Presentation incoherent, absent, or fails to communicate intent.'
        }
    }
];

export const conceptualDesignRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Concept Strength & Integration',
        subText: '- Clarity of design intent\n- Contextual or thematic grounding\n- Expression through diagrams/narratives\n- Integration into spatial planning, form, zoning',
        weightage: 30,
        bloomsLevel: 'Understand / Create',
        levelDescriptions: {
            el1: 'Concept is strong, original, and fully integrated with theme, context, and planning.',
            el2: 'Concept aligns well with design intent and theme, minor refinements needed.',
            el3: 'Concept is clear but not deeply integrated into design intent or planning.',
            el4: 'Basic concept present but lacks coherence or strong thematic link.',
            el5: 'Weak concept with limited understanding or forced integration.',
            el6: 'No clear concept or not submitted.'
        }
    },
    {
        text: 'Area Planning & Functional Logic',
        subText: '- Completeness and accuracy of space listing\n- Logical categorization (public/private/service)\n- Justification of space allocation\n- Spatial hierarchy and efficiency',
        weightage: 30,
        bloomsLevel: 'Apply / Analyze',
        levelDescriptions: {
            el1: 'Space planning is highly efficient and logical, seamlessly addressing function and user needs.',
            el2: 'Planning is effective with strong logic and minor refinements required.',
            el3: 'Planning is generally sound, though some inefficiencies exist.',
            el4: 'Meets functional basics but lacks depth in space efficiency and hierarchy.',
            el5: 'Disjointed or weak planning with major functional gaps.',
            el6: 'No functional planning or not submitted.'
        }
    },
    {
        text: 'Zoning & Site Organization',
        subText: '- Clarity of zoning on site\n- Alignment with site conditions (climate, access, views)\n- Internal & external circulation\n- Universal access and service strategy',
        weightage: 30,
        bloomsLevel: 'Analyze / Evaluate',
        levelDescriptions: {
            el1: 'Zoning is clear, logical, and well aligned with site conditions and access; demonstrates advanced spatial hierarchy.',
            el2: 'Zoning is effective overall with small refinements needed for better coherence.',
            el3: 'Zoning is adequate but shows some issues with circulation or site alignment.',
            el4: 'Basic zoning is attempted but poorly aligned with site conditions.',
            el5: 'Zoning is weak with major issues in logic and hierarchy.',
            el6: 'No zoning strategy or not submitted.'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '-Clarity & Hierarchy of Information\n-Graphic Representation & Visual Appeal\n-Verbal & Written Communication\n-Technical Drawings & Documentation',
        weightage: 10,
        bloomsLevel: 'Understand / Apply / Create',
        levelDescriptions: {
            el1: 'Presentation is professional, clear, and engaging; visuals, drawings, and communication are precise and confident.',
            el2: 'Presentation is strong overall; minor refinements needed in visuals or articulation.',
            el3: 'Presentation communicates essentials but lacks polish and engagement.',
            el4: 'Meets basic requirements but struggles with clarity and coherence.',
            el5: 'Presentation is incomplete or unclear, making understanding difficult.',
            el6: 'Presentation incoherent, absent, or fails to communicate intent.'
        }
    }
];

export const liveCaseStudyRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'SITE ANALYSIS & CONTEXTUAL UNDERSTANDING',
        subText: '-Environmental & Climatic Response: Understanding of climate, topography, vegetation, and hydrology, and their impact on design.\n-Cultural & Socioeconomic Context: Awareness of local traditions, lifestyles, and socio-economic factors influencing resort design.\n-Spatial & Visual Connectivity: Consideration of views, access points, and relationship with the surroundings.\n-Site Constraints & Opportunities: Identification of site challenges (e.g., legal restrictions, natural hazards) and potential advantages for design.',
        weightage: 20,
        bloomsLevel: 'Understanding',
        levelDescriptions: {
            el1: 'Demonstrates deep understanding of climate, context, and site opportunities, integrating them seamlessly.',
            el2: 'Strong understanding of site factors; minor refinements in integration needed.',
            el3: 'Covers key site aspects but lacks depth in certain areas.',
            el4: 'Basic analysis present but with major gaps in climate, culture, or context.',
            el5: 'Limited or fragmented analysis of site context and constraints.',
            el6: 'No meaningful site analysis or not submitted.'
        }
    },
    {
        text: 'SUSTAINABILITY & ENVIRONMENTAL RESPONSIVENESS',
        subText: '-Passive Design Strategies: Use of natural light, ventilation, shading, and other passive techniques.\n-Water & Waste Management: Integration of rainwater harvesting, greywater recycling, and solid waste disposal methods.\n-Material Selection & Lifecycle Considerations: Use of eco-friendly, locally available, and low-carbon materials.\n-Energy Efficiency & Carbon Footprint: Implementation of renewable energy sources and energy-efficient systems.',
        weightage: 40,
        bloomsLevel: 'Applying',
        levelDescriptions: {
            el1: 'Integrates advanced strategies for passive design, energy efficiency, and environmental responsiveness.',
            el2: 'Sustainability measures are well integrated, with scope for deeper innovation.',
            el3: 'Basic sustainable strategies applied, lacks depth in efficiency or integration.',
            el4: 'Minimal coverage of sustainability; lacks comprehensive approach.',
            el5: 'Superficial sustainability attempts with poor justification.',
            el6: 'No sustainability consideration or not submitted.'
        }
    },
    {
        text: 'FUNCTIONALITY & SPATIAL ORGANISATION',
        subText: '-Zoning & Space Planning: Logical arrangement of public, semi-public, and private spaces.\n-Circulation & Accessibility: Efficient movement patterns for guests, staff, and service areas, including accessibility provisions.\n-User Experience & Comfort: Consideration of privacy, interaction with nature, and guest convenience.\n-Operational Efficiency: Optimization of back-of-house functions like housekeeping, kitchens, and maintenance areas.',
        weightage: 15,
        bloomsLevel: 'Analyzing',
        levelDescriptions: {
            el1: 'Functional layout is advanced, with efficient zoning, circulation, and user experience.',
            el2: 'Layout is logical and coherent, some refinements needed in hierarchy or flow.',
            el3: 'Layout is functional overall but shows minor inefficiencies.',
            el4: 'Meets minimum requirements but lacks refinement in planning or usability.',
            el5: 'Poorly organized layout with significant usability issues.',
            el6: 'No clear spatial organization or not submitted.'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '-Clarity & Hierarchy of Information\n-Graphic Representation & Visual Appeal\n-Verbal & Written Communication\n-Technical Drawings & Documentation',
        weightage: 10,
        bloomsLevel: 'Creating',
        levelDescriptions: {
            el1: 'Presentation is professional, structured, and highly engaging; visuals, drawings, and communication are precise.',
            el2: 'Presentation is clear and effective; minor improvements needed.',
            el3: 'Presentation covers essentials but lacks polish or strong articulation.',
            el4: 'Basic presentation with gaps in clarity or engagement.',
            el5: 'Presentation limited in clarity, visuals, or articulation.',
            el6: 'Presentation incoherent, absent, or fails to communicate intent.'
        }
    }
];

export const designRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Site Zoning (Application of site analysis)',
        subText: '',
        weightage: 20,
        bloomsLevel: 'Applying',
        levelDescriptions: {
            el1: "Zoning responds intuitively to site conditions, constraints, and opportunities, creating a design that feels tailored to the context.",
            el2: 'Zoning is generally effective, with a logical arrangement of spaces and good consideration of site influences.',
            el3: 'Zones are functional but lack depth in responding to site features; reasoning behind placement feels thin.',
            el4: 'Zones exist but are loosely connected to site logic, suggesting superficial engagement with analysis.',
            el5: 'Zoning is unconvincing, overlooking important site conditions and resulting in weak functionality.',
            el6: 'No evidence of zoning logic; spaces appear scattered or arbitrarily arranged.'
        }
    },
    {
        text: 'Circulation, Accessibility (Universal accessibility, Functionality) & Services',
        subText: '',
        weightage: 20,
        bloomsLevel: 'Analyzing',
        levelDescriptions: {
            el1: 'Circulation flows naturally with no bottlenecks, while accessibility and service routes are seamlessly embedded and intuitive.',
            el2: 'Circulation is smooth and logical overall, with services well-considered and only small adjustments needed.',
            el3: 'Flow is workable but feels rigid in places; accessibility is present but not comprehensive.',
            el4: 'Circulation exists but is clumsy; accessibility or services are addressed only in part.',
            el5: 'Circulation is fragmented or confusing, with serious accessibility and service oversights.',
            el6: 'Circulation and services are missing or ineffective, showing disregard for basic functional needs.'
        }
    },
    {
        text: 'Massing & Spatial organisation of built units (Spatial proximity, Built-unbuilt relationship)',
        subText: '',
        weightage: 15,
        bloomsLevel: 'Evaluating',
        levelDescriptions: {
            el1: 'Massing creates a harmonious built-unbuilt relationship and delivers a strong sense of order, hierarchy, and user experience.',
            el2: 'Massing and organization are sound, with a clear sense of proportion and placement; refinement could enhance impact.',
            el3: 'Massing is adequate but generic, with limited articulation of hierarchy or experiential quality.',
            el4: 'Organisation is present but lacks clarity or hierarchy; spaces feel loosely connected.',
            el5: 'Massing is weak or inconsistent, with poor sense of scale or ambiguous relationships.',
            el6: 'No clear massing or spatial logic; buildings appear randomly placed or undefined.'
        }
    },
    {
        text: 'Compliance with standards, regulations and bye-laws',
        subText: '',
        weightage: 10,
        bloomsLevel: 'Understanding',
        levelDescriptions: {
            el1: 'Design fully aligns with all applicable codes, standards, and bye-laws, reflecting accuracy and responsibility.',
            el2: 'Adheres to regulations with only minor lapses or technical corrections needed.',
            el3: 'Demonstrates awareness of standards but overlooks details, leading to small errors.',
            el4: 'Shows partial compliance, with several rules misapplied or neglected.',
            el5: 'Barely addresses regulations, missing most essential requirements.',
            el6: 'Ignores or disregards standards entirely, or no attempt is made.'
        }
    },
    {
        text: 'Integration with Natural Features (Topography & Vegetation)',
        subText: '',
        weightage: 15,
        bloomsLevel: 'Applying',
        levelDescriptions: {
            el1: "Design works with the site's natural features rather than against them, turning topography and vegetation into assets for aesthetics, ecology, and function.",
            el2: 'Natural features are incorporated thoughtfully, though a few opportunities are left unexplored.',
            el3: 'Site features are acknowledged and used in basic ways but lack creative application.',
            el4: 'Natural elements are present in the design but treated superficially or inconstently.',
            el5: 'Little attention given to the natural site context; features are minimally reflected.',
            el6: 'Natural features ignored completely, or no design damages site conditions.'
        }
    },
    {
        text: 'Contour management, Water harvesting, Ecological sensitivity',
        subText: '',
        weightage: 10,
        bloomsLevel: 'Evaluating',
        levelDescriptions: {
            el1: 'Strategy demonstrates innovation, ensuring contours, water, and ecology are seamlessly integrated for sustainability and long-term resilience.',
            el2: 'Approaches contour and water management well, with ecological measures thoughtfully planned but improvable.',
            el3: 'Applies sustainability practices in parts, though unevenly and without deeper integration.',
            el4: 'Attempts to address contours and ecology but execution is inconstent or basic.',
            el5: 'Neglects ecological and water-sensitive planning, creating negative site impacts.',
            el6: 'Makes no attempt at ecological or water-sensitive measures.'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '-Clarity & Hierarchy of Information\n-Graphic Representation & Visual Appeal\n-Verbal & Written Communication\n-Technical Drawings & Documentation',
        weightage: 10,
        bloomsLevel: 'Creating',
        levelDescriptions: {
            el1: 'Presentation is professional, polished, and engaging. Information flows logically, visuals are compelling, technical drawings are precise, and communication is clear and confident.',
            el2: 'Presentation is strong, with good clarity, visuals, and documentation. Small refinements would make it sharper and more engaging.',
            el3: 'Presentation communicates the essentials but lacks polish; visuals, structure, or articulation need improvement.',
            el4: 'Presentation covers basic requirements but struggles with clarity, completeness, or audience engagement.',
            el5: 'Presentation is weak, unclear, or incomplete in multiple aspects, making the design hard to follow.',
            el6: 'Presentation incoherent, absent, or fails to communicate intent effectively.'
        }
    }
];


export const predefinedActivityTemplates: (Omit<Activity, 'id' | 'criteria'> & {criteria?: Omit<Criteria, 'id'>[]})[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', criteria: dataCollectionRubric },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', criteria: literatureCaseStudyRubric },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', criteria: siteAnalysisRubric },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', criteria: conceptualDesignRubric },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', criteria: liveCaseStudyRubric },
  { name: 'Design', description: 'Developing the final design submission.', criteria: designRubric },
];

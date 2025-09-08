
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
        subText: '- Clarity & Hierarchy of Information.\n- Graphic Representation & Visual Appeal.\n- Verbal & Written Communication.\n- Technical Drawings & Documentation.',
        weightage: 10,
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
        levelDescriptions: {
            el1: "Comprehensive analysis of the site's location, including orientation, boundaries, topography, vegetation, water bodies, circulation paths, built structures, and open spaces.",
            el2: 'Detailed analysis with minor gaps in documentation of geographical and physical features.',
            el3: 'Covers most aspects of site documentation but lacks depth in certain areas.',
            el4: 'Basic understanding with adequate but limited documentation.',
            el5: 'Minimal understanding with incomplete documentation of site features.',
            el6: 'Negligible analysis and documentation of site characteristics.'
        }
    },
    {
        text: 'Climatic & Environmental Response',
        subText: 'Involves the study and analysis of sun paths, wind directions, rainfall, humidity, natural drainage, and vegetation to optimize design for natural ventilation, daylighting, shading, and thermal comfort.',
        weightage: 10,
        levelDescriptions: {
            el1: 'Thorough study and optimization of sun paths, wind directions, rainfall, humidity, and natural drainage for optimal design.',
            el2: 'Strong analysis but with minor areas for improvement in environmental response.',
            el3: 'Adequate study with moderate consideration of climatic factors.',
            el4: 'Basic attempt to incorporate climatic factors in design, needs more depth.',
            el5: 'Insufficient analysis of climatic and environmental conditions.',
            el6: 'No consideration of climatic or environmental factors in design.'
        }
    },
    {
        text: 'Cultural & Social Context',
        subText: 'Encompasses understanding user behavior, community patterns, local traditions, daily rhythms, and other culturally significant features that can influence design use and spatial hierarchy.',
        weightage: 10,
        levelDescriptions: {
            el1: 'Deep integration of user behavior, community patterns, and local traditions into spatial design.',
            el2: 'Strong understanding of cultural context with minor lacks in design application.',
            el3: 'Basic insight into cultural context but lacking in-depth understanding.',
            el4: 'Some recognition of cultural aspects, needs further integration.',
            el5: "Limited understanding of the site's cultural and social context.",
            el6: 'No integration of cultural or social context in design.'
        }
    },
    {
        text: 'Infrastructure & Services',
        subText: 'Involves analyzing access roads, parking, utilities, water and sewage systems, power lines, service entries, and proximity to essential facilities.',
        weightage: 10,
        levelDescriptions: {
            el1: 'Exhaustive analysis of all access roads, utilities, and proximity to essential sites with innovative service integration.',
            el2: 'Effective analysis with minor areas needing improvements to infrastructure assimilation.',
            el3: 'Adequate identification with reasonable integration of infrastructural elements.',
            el4: 'Basic identification with significant gaps in understanding of the infrastructure.',
            el5: 'Weak analysis and limited consideration for infrastructure and services.',
            el6: 'No analysis or integration of infrastructure or services.'
        }
    },
    {
        text: 'Site Challenges & Constraints',
        subText: 'Recognizes legal, topographical, or environmental issues such as slope instability, flooding, poor soil conditions, or noise pollution, and how to strategize mitigation measures.',
        weightage: 20,
        levelDescriptions: {
            el1: 'Comprehensive identification and innovative solution to legal, topographical, and environmental constraints.',
            el2: 'Strong identification of constraints with effective strategies to address them.',
            el3: 'Reasonable identification with some gaps in addressing constraints.',
            el4: 'Minimal identification and basic strategies for site challenges.',
            el5: 'Limited understanding of site constraints with no effective strategies.',
            el6: 'No recognition or strategies to address site challenges.'
        }
    },
    {
        text: 'Opportunities & Potentials',
        subText: 'Highlights beneficial site features like scenic views, natural buffers, potential for passive design, community integration, or future expansion possibilities.',
        weightage: 20,
        levelDescriptions: {
            el1: 'Exceptional highlighting of beneficial site features with strategic integration into design.',
            el2: 'Strong emphasis on site potentials with minor areas for further exploration.',
            el3: 'Adequate recognition and integration of site opportunities.',
            el4: 'Basic attempt to utilise site potentials in design.',
            el5: 'Limited identification of potential site benefits and opportunities.',
            el6: 'No recognition or integration of advantageous site features.'
        }
    },
    {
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
];

export const conceptualDesignRubric: Omit<Criteria, 'id'>[] = [
    {
        text: 'Concept Strength & Integration',
        subText: '- Clarity of design intent\n- Contextual or thematic grounding\n- Expression through diagrams/narratives\n- Integration into spatial planning, form, zoning',
        weightage: 30,
        levelDescriptions: {
            el1: 'Demonstrates a comprehensive understanding with impressive thematic connections and innovative design without needing improvements',
            el2: 'Displays a strong grasp of design intent and theme integration, requiring minor input to enhance overall coherence',
            el3: 'Shows clear theme comprehension with intentional design; only minor suggestions for improvement needed',
            el4: 'Understands the theme with a basic interpretation, requiring major revisions for a stronger connection',
            el5: 'Shows limited comprehension of the theme, struggling to articulate design intent, requiring extensive modifications',
            el6: 'Fails to demonstrate thematic comprehension or design intent with little to no submission'
        }
    },
    {
        text: 'Area Planning & Functional Logic',
        subText: '- Completeness and accuracy of space listing\n- Logical categorization (public/private/service)\n- Justification of space allocation\n- Spatial hierarchy and efficiency',
        weightage: 30,
        levelDescriptions: {
            el1: 'Plans show outstanding integration and functionality, taking user and environmental needs into account seamlessly',
            el2: 'High standards of planning with logical, efficient space usage; suggestions are minor and for specific enhancements',
            el3: 'Generally efficient planning; minor detailing needed for coherence and integration',
            el4: 'Basic logical structure is evident but requires significant improvements to functionality',
            el5: 'Planning is disjointed with inefficient space usage, showing significant comprehension issues',
            el6: 'Plans are non-existent or lack functional logic with no submission provided'
        }
    },
    {
        text: 'Zoning & Site Organization',
        subText: '- Clarity of zoning on site\n- Alignment with site conditions (climate, access, views)\n- Internal & external circulation\n- Universal access and service strategy',
        weightage: 30,
        levelDescriptions: {
            el1: 'Excellently organized zoning with detailed rationale effectively aligning with the site conditions',
            el2: 'Zoning plans effectively reflect site needs, needing only minimal tweaks for optimal alignment',
            el3: 'Clear zoning with some site alignment issues requires moderate enhancements',
            el4: 'Basic zoning in place but not well-aligned with site conditions, needing detailed revision',
            el5: 'Zoning logic is weak with major errors in site condition adherence needing substantial revision',
            el6: 'No zoning logic apparent, entirely neglects site specifics'
        }
    },
    {
        text: 'PRESENTATION SKILLS',
        subText: '- Clarity & Hierarchy of Information\n- Graphic Representation & Visual Appeal\n- Verbal & Written Communication\n- Technical Drawings & Documentation',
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
            el5: "Limited analysis with major gaps in understanding the site's context.",
            el6: 'No meaningful site analysis or contextual integration present.'
        }
    },
    {
        text: 'SUSTAINABILITY & ENVIRONMENTAL RESPONSIVENESS',
        subText: '-Passive Design Strategies: Use of natural light, ventilation, shading, and other passive techniques.\n-Water & Waste Management: Integration of rainwater harvesting, greywater recycling, and solid waste disposal methods.\n-Material Selection & Lifecycle Considerations: Use of eco-friendly, locally available, and low-carbon materials.\n-Energy Efficiency & Carbon Footprint: Implementation of renewable energy sources and energy-efficient systems.',
        weightage: 40,
        levelDescriptions: {
            el1: 'Integrates passive strategies, renewable energy, water conservation, and eco-sensitive design at an advanced level.',
            el2: 'Applies sustainability measures with clarity and consistency, opportunities for deeper innovation remain.',
            el3: 'Demonstrates good use of sustainable strategies, but could enhance efficiency or integration.',
            el4: 'Basic sustainability aspects covered, but lacks a comprehensive approach.',
            el5: 'Sustainability elements present but poorly implemented or justified.',
            el6: 'Lacks any environmental consideration in design.'
        }
    },
    {
        text: 'FUNCTIONALITY & SPATIAL ORGANISATION',
        subText: '-Zoning & Space Planning: Logical arrangement of public, semi-public, and private spaces.\n-Circulation & Accessibility: Efficient movement patterns for guests, staff, and service areas, including accessibility provisions.\n-User Experience & Comfort: Consideration of privacy, interaction with nature, and guest convenience.\n-Operational Efficiency: Optimization of back-of-house functions like housekeeping, kitchens, and maintenance areas.',
        weightage: 25,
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


export const predefinedActivityTemplates: (Omit<Activity, 'id' | 'criteria'> & {criteria?: Omit<Criteria, 'id'>[]})[] = [
  { name: 'Data Collection', description: 'Gathering relevant data for the project.', criteria: dataCollectionRubric },
  { name: 'Literature Case Study', description: 'Conducting an in-depth study of existing literature and case studies.', criteria: literatureCaseStudyRubric },
  { name: 'Site Analysis', description: 'Evaluating the project site and its context.', criteria: siteAnalysisRubric },
  { name: 'Conceptual Design and Zoning', description: 'Developing initial design concepts and zoning plans.', criteria: conceptualDesignRubric },
  { name: 'Live Case Study', description: 'Analyzing real-world examples and scenarios.', criteria: liveCaseStudyRubric },
];

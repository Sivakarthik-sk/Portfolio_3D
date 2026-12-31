export interface MetricItem {
  value: number | null;
  decimals?: number;
  suffix?: string;
  displayLabel: string;
  sublabel: string;
}

export interface StackCategory {
  title: string;
  items: string[];
}

export interface ShowcaseBeat {
  id: string;
  tag: string;
  title: string;
  description: string;
  metric: string;
  range: [number, number];
}

export type ProjectTier = 'core' | 'active' | 'catalog';

export type ProjectCategory =
  | 'Autonomous & EV'
  | 'AI & Multi-Agent'
  | 'Cybersecurity'
  | 'Community & Live-in-Labs'
  | 'Proposed AI/Sustainability'
  | 'Software Engineering Concepts'
  | 'Robotics & HRI (KAIST URP)';

export type ProjectStatus =
  | 'Competition / Practical Implementation'
  | 'Research / Active Development'
  | 'Research / Development'
  | 'Community Implementation'
  | 'Academic Case Study'
  | 'Cybersecurity Research'
  | 'Course Project Concept'
  | 'Research Direction / Proposed'
  | 'Research Concept'
  | 'Proposed Concept';

export type ProjectModelType =
  | 'dccf_ev'
  | 'vru_graph'
  | 'av_trajectory'
  | 'agentos_mara'
  | 'cyberswarm_mtd'
  | 'robocon_bot'
  | 'yolo_iruvd'
  | 'sentinel_x'
  | 'physical_ai'
  | 'viasat_kasat'
  | 'ai_cyber_def'
  | 'gnn_cyber'
  | 'deepfake'
  | 'misinfo'
  | 'ecogram'
  | 'concept_nav'
  | 'concept_drone'
  | 'concept_driving'
  | 'concept_edge_ai'
  | 'concept_flood'
  | 'concept_crop'
  | 'concept_water'
  | 'concept_wildfire'
  | 'concept_waste'
  | 'concept_parking'
  | 'concept_time'
  | 'concept_decay'
  | 'concept_bug'
  | 'concept_evolution'
  | 'concept_passport'
  | 'concept_hallucination'
  | 'concept_permission'
  | 'concept_synthetic'
  | 'concept_api'
  | 'concept_repro'
  | 'concept_hand_data'
  | 'concept_motion_gen'
  | 'concept_haptic_hri';

export type StatusFilterTab =
  | 'All'
  | 'Core 6 (Germany 2028)'
  | 'Active / Implemented'
  | 'Academic / Course'
  | 'Proposed Concepts';

export interface ProjectItem {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  tier: ProjectTier;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  details: string[];
  techStack: string[];
  modelType: ProjectModelType;
  accentColor: string;
  githubUrl?: string;
  relatedNote?: string;
}

export interface ResearchItem {
  id: string;
  year: string;
  venue: string;
  title: string;
  role: string;
  description: string;
  tag: string;
}

export interface AwardItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  detail: string;
}

export const PORTFOLIO_PROFILE = {
  brandMark: 'SB.',
  name: 'SIVAKARTHIK BASKAR',
  role: 'AI, Autonomous Vehicles, Robotics & Intelligent Transportation Systems',
  availability: 'TARGETING 2028 MS ENTRY · GERMANY (TU9 & RWTH AACHEN)',
  email: 'sivakarthikbaskar@gmail.com',
  github: 'https://github.com/Sivakarthik-sk',
  portfolioRepo: 'https://github.com/Sivakarthik-sk/Portfolio_3D',
  linkedin: 'https://www.linkedin.com/in/sivakarthik-baskar-068516329',
  resumeUrl: '/resume.pdf',
  location: 'Coimbatore / Nagercoil, India',
  university: 'Amrita Vishwa Vidyapeetham',
  degree: 'B.Tech Computer Science & Engineering · Minor in AI/ML',
  cgpa: '9.20 / 10.0',
  spokenIntro:
    "Hi! Welcome to Sivakarthik Baskar's research portfolio. I'm your interactive guide as he works toward his 2028 Master's in Germany across TU9 and RWTH Aachen. Let's explore his autonomous vehicle systems, robotics, AI, and research — scroll down or click me to chat!",
  spokenIntroTa:
    'வணக்கம்! சிவகார்த்திக் பாஸ்கரின் ஆராய்ச்சி போர்ட்ஃபோலியோவுக்கு வரவேற்கிறேன். 2028-ல் ஜெர்மனியில் உள்ள TU9 மற்றும் RWTH Aachen பல்கலைக்கழகங்களில் எம்.எஸ். படிக்க இவர் தயாரிக்கும் ஏஐ, ரோபோடிக்ஸ் மற்றும் ஆட்டோனாமஸ் வாகன ஆராய்ச்சிகளை ஒன்றாகப் பார்க்கலாம்!',
};

export const ROAD_TO_GERMANY_2028 = {
  eyebrow: 'ROAD TO GERMANY 2028 // MS RESEARCH DOSSIER',
  cohort: 'Winter / Summer 2028 MS Entry — Germany',
  universities: 'TU9 Alliance & RWTH Aachen',
  tracks: [
    'TU Munich — Transportation Systems / Informatics',
    'RWTH Aachen — Transport Engineering & Mobility / Human-Centered Intelligent Systems',
    'TU Berlin & LMU — Autonomous Systems & AI/CS Research Labs',
  ],
  corePillarNote:
    'The 6 Core Research Projects anchor this 2028 MS dossier, spanning dynamic EV charging, VRU traffic prediction, consequence-aware robotics, edge MTD security, and IDC Robocon hardware.',
  transparencyNote:
    'Academic Transparency: Every entry is tagged honestly across Implemented / Active Research, Competition Hardware, Academic Case Study, and Proposed Concept / Idea.',
};

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'showcase', label: 'Showcase' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'contact', label: 'Contact' },
] as const;

export const ABOUT_CONTENT = {
  eyebrow: '01 // ENGINEERING PROFILE & GERMANY 2028 TARGET',
  heading:
    'Advancing autonomous mobility, intelligent transportation, and physical robotics for 2028 MS research in Germany.',
  bioLines: [
    'B.Tech Computer Science & Engineering undergraduate at Amrita Vishwa Vidyapeetham with an AI/ML minor (9.20 CGPA), preparing an applied research portfolio for Winter/Summer 2028 Master’s admission across Germany’s TU9 universities and RWTH Aachen.',
    'Focused on autonomous vehicles, intelligent transportation systems (CARLA & MATLAB simulation, V2I conductive charging, VRU pedestrian prediction), physical robotics (IDC Robocon Tokyo, ROS 2), and consequence-aware multi-agent AI.',
  ],
  metrics: [
    {
      value: 9.2,
      decimals: 2,
      displayLabel: '9.20',
      sublabel: 'B.Tech CSE · AI/ML Minor CGPA',
    },
    {
      value: 2028,
      decimals: 0,
      displayLabel: 'Germany 2028',
      sublabel: 'TU9 & RWTH Aachen Target',
    },
    {
      value: 2026,
      decimals: 0,
      displayLabel: "IDC Robocon '26",
      sublabel: 'Tokyo, Japan · Robotics',
    },
    {
      value: null,
      displayLabel: '38 Entries',
      sublabel: '6 Core · Active · Concept Archive',
    },
  ] satisfies MetricItem[],
  stackCategories: [
    {
      title: 'AI & Vision',
      items: ['PyTorch', 'OpenCV', 'YOLOv8', 'MediaPipe'],
    },
    {
      title: 'Robotics & Simulation',
      items: ['ROS 2 Jazzy', 'CARLA', 'MATLAB/Simulink', 'Gazebo', 'MuJoCo', 'Fusion 360'],
    },
    {
      title: 'Systems & Web',
      items: ['Python', 'C++', 'TypeScript', 'React', 'Electron.js', 'Playwright'],
    },
  ] satisfies StackCategory[],
  marqueeRowOne: [
    'PyTorch',
    'ROS 2 Jazzy',
    'CARLA Simulator',
    'MATLAB Simulink',
    'YOLOv8',
    'OpenCV',
    'MuJoCo',
    'Gazebo',
  ],
  marqueeRowTwo: [
    'Python',
    'C++',
    'TypeScript',
    'React Three Fiber',
    'Raspberry Pi 5',
    'Playwright',
    'Fusion 360',
    'CUDA',
  ],
};

export const FLAGSHIP_SHOWCASE = {
  eyebrow: '02 // FLAGSHIP DIGITAL TWIN SIMULATION (PROTOTYPE)',
  title: 'Dynamic Conductive Charging Framework',
  subtitle:
    'Simulated CARLA + MATLAB highway architecture featuring a side-extending lateral pantograph, V2I segment authentication, and ~50 kW net / 54.26 kW grid-reference dynamic energy transfer.',
  beats: [
    {
      id: 'beat-1',
      tag: '01 / HIGHWAY CRUISE & V2I HANDSHAKE',
      title: 'Roadside V2I Authentication',
      description:
        'At 60 km/h highway cruise, the EV discovers roadside V2I power nodes and exchanges encrypted footprint authorization before deploying any mechanical linkage.',
      metric: 'V2I: DISCOVERING → AUTH: VERIFIED',
      range: [0.0, 0.33],
    },
    {
      id: 'beat-2',
      tag: '02 / SIDE-EXTENDING PANTOGRAPH',
      title: 'Lateral Road-Rail Engagement',
      description:
        'The underbody side-mounted dual-link pantograph unfolds horizontally—never overhead—locking its graphite roller shoe cleanly onto the segmented roadside conductive rail.',
      metric: 'Side Sill Articulated Collector · Segmented Rail',
      range: [0.34, 0.67],
    },
    {
      id: 'beat-3',
      tag: '03 / ACTIVE TRANSFER & HANDOVER',
      title: 'Safety-Gated Segment Energization',
      description:
        'Only the rail segment directly alongside the EV energizes (~50 kW net / 54.26 kW grid ref. target) while upstream/downstream segments remain isolated and cells charge.',
      metric: 'CARLA + MATLAB Sim · Zero Exposed Live Ahead/Behind',
      range: [0.68, 1.0],
    },
  ] satisfies ShowcaseBeat[],
};

export const STATUS_FILTER_TABS: StatusFilterTab[] = [
  'All',
  'Core 6 (Germany 2028)',
  'Active / Implemented',
  'Academic / Course',
  'Proposed Concepts',
];

export const ALL_PROJECTS: ProjectItem[] = [
  // ================= TIER 1: 6 CORE PRIORITY RESEARCH PROJECTS =================
  {
    id: 'dccf-ev',
    number: 1,
    title: 'Dynamic Conductive Charging of Electric Vehicles',
    shortTitle: 'Dynamic Conductive EV Charging (DCCF)',
    tier: 'core',
    category: 'Autonomous & EV',
    status: 'Research / Active Development',
    summary:
      'Side-mounted lateral pantograph connecting highway EVs to segmented roadside conductive rails via V2I authentication, simulated in CARLA and MATLAB.',
    details: [
      'Side-mounted articulated pantograph deploys laterally from the right sill onto segmented roadside conductive rails.',
      'CARLA & MATLAB co-simulation modeling V2I segment authentication, lateral tracking, and charging control.',
      'Targeted ~50 kW net / 54.26 kW grid-ref simulated transfer; preparing potential patent filing and journal manuscript.',
    ],
    techStack: ['CARLA', 'MATLAB / Simulink', 'Python', 'SciPy SLSQP', 'V2I Control', 'ROS 2'],
    modelType: 'dccf_ev',
    accentColor: '#38bdf8',
    githubUrl: 'https://github.com/Sivakarthik-sk',
    relatedNote: 'Anchor Pillar 01 for 2028 Germany MS (TU Munich / RWTH Aachen Transportation)',
  },
  {
    id: 'vru-rolling-gap',
    number: 2,
    title:
      'Bayesian Spatiotemporal Graph-Based Prediction of Socially Influenced Rolling-Gap Crossing Behaviour in Pedestrian Groups under Heterogeneous Indian Traffic',
    shortTitle: 'Bayesian ST-GNN Pedestrian VRU Prediction',
    tier: 'core',
    category: 'Autonomous & EV',
    status: 'Research / Active Development',
    summary:
      'SMART / HuT Labs research predicting rolling-gap crossing intention in pedestrian groups under unstructured Indian traffic using GNNs, pose estimation, and temporal modeling.',
    details: [
      'Models group social influence and rolling-gap acceptance dynamics in heterogeneous, lane-less Indian traffic.',
      'Fuses pose estimation, spatiotemporal graph neural networks (ST-GNN), and Bayesian uncertainty envelopes.',
      'Developed under SMART / HuT Labs applied research for safety-critical autonomous vehicle planning.',
    ],
    techStack: ['PyTorch', 'Spatiotemporal GNN', 'Bayesian DL', 'YOLOv8', 'OpenCV', 'Pose Estimation'],
    modelType: 'vru_graph',
    accentColor: '#818cf8',
    githubUrl: 'https://github.com/Sivakarthik-sk',
    relatedNote: 'Anchor Pillar 02 for 2028 Germany MS (Human-Centered Intelligent Systems)',
  },
  {
    id: 'risk-aware-av-trajectory',
    number: 3,
    title: 'Risk-Aware Autonomous Vehicle Trajectory Prediction',
    shortTitle: 'Risk-Aware AV Trajectory Prediction',
    tier: 'core',
    category: 'Autonomous & EV',
    status: 'Research Direction / Proposed',
    summary:
      'Research-oriented AI/ML direction forecasting surrounding vehicle trajectories while explicitly weighting collision risk and interaction uncertainty.',
    details: [
      'Forecasts multi-modal future trajectories of surrounding traffic agents across interactive highway merges.',
      'Incorporates explicit risk-sensitivity priors so downstream planners penalize high-consequence tail events.',
      'Formulated as a proposed AI/ML motion-prediction research direction complementing VRU prediction.',
    ],
    techStack: ['PyTorch', 'Motion Forecasting', 'Risk Modeling', 'Interaction Graphs', 'CARLA'],
    modelType: 'av_trajectory',
    accentColor: '#f59e0b',
    githubUrl: 'https://github.com/Sivakarthik-sk',
    relatedNote: 'Proposed 2028 MS research direction extending VRU work to vehicle-vehicle risk',
  },
  {
    id: 'agentos-mara',
    number: 4,
    title:
      'AGENTOS – Consequence-Aware Memory and Active Intelligence for Autonomous Decision-Making in Dynamic Disaster Environments',
    shortTitle: 'AGENTOS & MARA Disaster Intelligence',
    tier: 'core',
    category: 'AI & Multi-Agent',
    status: 'Research Concept',
    summary:
      'Autonomous disaster-response intelligence framework uniting multimodal perception, RL, Bayesian uncertainty, memory-aware replanning, and the proposed MARA algorithm.',
    details: [
      'Simulation navigation & rescue framework combining multimodal perception, reinforcement learning, and Bayesian uncertainty.',
      'Introduces consequence-aware structured physical memory for risk-sensitive replanning in collapsing environments.',
      'Includes the proposed MARA (Memory-Aware Risk-Adaptive) decision algorithm.',
    ],
    techStack: ['Multimodal VLMs', 'Reinforcement Learning', 'Bayesian Uncertainty', 'MARA Algorithm', 'Simulation'],
    modelType: 'agentos_mara',
    accentColor: '#34d399',
    githubUrl: 'https://github.com/Sivakarthik-sk',
    relatedNote: 'Overarching Physical AI / Embodied Intelligence research concept',
  },
  {
    id: 'cyberswarm-mtd',
    number: 5,
    title: 'CyberSwarm-MTD – Risk-Aware Swarm-Based Moving Target Defense',
    shortTitle: 'CyberSwarm-MTD Edge Defense',
    tier: 'core',
    category: 'Cybersecurity',
    status: 'Cybersecurity Research',
    summary:
      'Decentralized edge-network protection using risk-aware swarm intelligence for adaptive Moving Target Defense under disruption-budget constraints.',
    details: [
      'Coordinates decentralized edge nodes with swarm intelligence to mutate exposed ports, routes, and topologies.',
      'Balances security risk reduction against strict service disruption-budget constraints.',
      'Evaluated via Monte Carlo simulations against multiple baselines; planned journal extension.',
    ],
    techStack: ['Python', 'Swarm Intelligence', 'Monte Carlo Sim', 'Edge Security', 'MTD'],
    modelType: 'cyberswarm_mtd',
    accentColor: '#a78bfa',
    githubUrl: 'https://github.com/Sivakarthik-sk',
    relatedNote: 'Q1 journal manuscript track · Core Pillar 05',
  },
  {
    id: 'idc-robocon-2026',
    number: 6,
    title: 'IDC Robocon 2026 – Autonomous Robotics System',
    shortTitle: 'IDC Robocon 2026 (Tokyo Hardware)',
    tier: 'core',
    category: 'Autonomous & EV',
    status: 'Competition / Practical Implementation',
    summary:
      'International robotics hardware built in Tokyo, Japan featuring Raspberry Pi 5, Camera Module 3, MobileNetV3 classification, RPR-220 line following, and PCA9685 servos.',
    details: [
      'Represented India internationally at IDC Robocon 2026 (Institute of Science Tokyo, Japan).',
      'Onboard Raspberry Pi 5 + Camera Module 3 running MobileNetV3 for real-time human-vs-robot classification.',
      'RPR-220 optical line-following array coupled with PCA9685 PWM servo control for ball-handling mechanisms.',
    ],
    techStack: ['Raspberry Pi 5', 'MobileNetV3', 'Camera Module 3', 'RPR-220', 'PCA9685', 'Python'],
    modelType: 'robocon_bot',
    accentColor: '#38bdf8',
    githubUrl: 'https://github.com/Sivakarthik-sk',
    relatedNote: 'Deployed competition hardware · Tokyo, Japan',
  },

  // ================= TIER 2: ACTIVE, COURSE, CASE STUDY & COMMUNITY (7-15) =================
  {
    id: 'yolo-iruvd',
    number: 7,
    title: 'YOLO-Based Vehicle Detection for Indian Road Traffic',
    shortTitle: 'YOLO Indian Traffic Detection (IRUVD)',
    tier: 'active',
    category: 'Autonomous & EV',
    status: 'Research / Development',
    summary:
      'Fine-tuned YOLO object detector trained on the IRUVD dataset (~4,000 images across 14 Indian road vehicle classes) using PyTorch and CUDA.',
    details: [
      'Trained on ~4,000 annotated IRUVD images spanning 14 heterogeneous Indian vehicle classes (autos, two-wheelers, trucks).',
      'GPU-accelerated PyTorch + CUDA training and mAP evaluation pipeline.',
      'Feeds upstream perception metrics into mixed-traffic VRU and trajectory studies.',
    ],
    techStack: ['YOLOv8', 'PyTorch', 'CUDA', 'IRUVD Dataset', 'OpenCV'],
    modelType: 'yolo_iruvd',
    accentColor: '#38bdf8',
    githubUrl: 'https://github.com/Sivakarthik-sk',
  },
  {
    id: 'sentinel-x-concept',
    number: 8,
    title:
      'SENTINEL-X – Evidence-Grounded Multi-Agent Autonomous Cyber Threat Investigation and Response System',
    shortTitle: 'SENTINEL-X Threat Investigation',
    tier: 'active',
    category: 'Cybersecurity',
    status: 'Course Project Concept',
    summary:
      'Multi-agent autonomous cyber threat detection, evidence-grounded investigation, and coordinated incident response architecture.',
    details: [
      'Coordinates specialized detection, graph-correlation, and response agents over host/network telemetry.',
      'Enforces evidence-grounded reasoning to prevent unsupported remediation triggers.',
      'Evolved from earlier AI-Based Autonomous Cyber Defence coursework (#11).',
    ],
    techStack: ['Multi-Agent LLM', 'Python', 'NetworkX', 'MITRE ATT&CK', 'FastAPI'],
    modelType: 'sentinel_x',
    accentColor: '#818cf8',
    githubUrl: 'https://github.com/Sivakarthik-sk',
  },
  {
    id: 'physical-ai-direction',
    number: 9,
    title: 'Physical AI / AGENTOS Research Direction',
    shortTitle: 'Physical AI / AGENTOS Direction',
    tier: 'active',
    category: 'AI & Multi-Agent',
    status: 'Research Direction / Proposed',
    summary:
      'Overarching embodied intelligence research agenda uniting VLMs, VLAs, LLM autonomous agents, world models, RL, and structured physical memory.',
    details: [
      'Explicitly framed as a long-horizon research roadmap bridging Vision-Language-Action (VLA) models and control.',
      'Combines world models, reinforcement learning, and structured episodic memory for physical environments.',
      'Guides sub-projects including AGENTOS / MARA (#4) and robotic manipulation studies.',
    ],
    techStack: ['VLMs & VLAs', 'World Models', 'Reinforcement Learning', 'Physical Memory'],
    modelType: 'physical_ai',
    accentColor: '#34d399',
    githubUrl: 'https://github.com/Sivakarthik-sk',
  },
  {
    id: 'viasat-kasat',
    number: 10,
    title: 'Viasat KA-SAT Cyberattack (2022) – Cybersecurity Case Study',
    shortTitle: 'Viasat KA-SAT (2022) Case Study',
    tier: 'active',
    category: 'Cybersecurity',
    status: 'Academic Case Study',
    summary:
      'Technical post-mortem analyzing the 2022 KA-SAT satellite modem wiper attack mechanisms, geopolitical impact, and defensive lessons.',
    details: [
      'Examines management-plane VPN misconfiguration, AcidRain wiper propagation, and modem bricking.',
      'Evaluates cascading spillover across European wind turbines and satellite ground segments.',
      'Completed as an Introduction to Cybersecurity academic case study.',
    ],
    techStack: ['Satellite Security', 'Threat Analysis', 'Incident Post-Mortem', 'ICS Defense'],
    modelType: 'viasat_kasat',
    accentColor: '#a78bfa',
  },
  {
    id: 'ai-autonomous-cyber-def',
    number: 11,
    title: 'AI-Based Autonomous Cyber Defence',
    shortTitle: 'AI Autonomous Cyber Defence',
    tier: 'active',
    category: 'Cybersecurity',
    status: 'Course Project Concept',
    summary:
      'Foundational autonomous agent concept for detecting, triaging, and defending network intrusions—later evolved into SENTINEL-X.',
    details: [
      'Explored agentic SOC triage loops for automated alert correlation and containment recommendations.',
      'Identified hallucination risks in autonomous blocking, motivating evidence-grounded design.',
      'Directly evolved into SENTINEL-X (#8).',
    ],
    techStack: ['AI Agents', 'Anomaly Detection', 'SOC Automation', 'Python'],
    modelType: 'ai_cyber_def',
    accentColor: '#818cf8',
  },
  {
    id: 'gnn-cyber-detection',
    number: 12,
    title: 'Cyberattack Detection Using Graph Neural Networks',
    shortTitle: 'GNN Network Attack Detection',
    tier: 'active',
    category: 'Cybersecurity',
    status: 'Proposed Concept',
    summary:
      'Proposed graph neural network architecture modeling lateral movement and anomalous edge topologies in enterprise network flows.',
    details: [
      'Represents hosts, sessions, and privilege edges as dynamic heterogeneous graphs.',
      'Targets structural detection of multi-hop intrusion paths missed by tabular packet classifiers.',
      'Proposed exploratory ML security concept.',
    ],
    techStack: ['PyTorch Geometric', 'Graph Neural Networks', 'NetFlow', 'Security'],
    modelType: 'gnn_cyber',
    accentColor: '#f43f5e',
  },
  {
    id: 'deepfake-detection-sys',
    number: 13,
    title: 'Deepfake Detection System',
    shortTitle: 'Physics-Informed Deepfake Detection',
    tier: 'active',
    category: 'AI & Multi-Agent',
    status: 'Proposed Concept',
    summary:
      'AI/ML multi-modal detection concept identifying manipulated video/audio media via spatial-temporal and physical consistency cues.',
    details: [
      'Targets deterministic multi-modal fusion of optical-flow physics and facial artifact cues.',
      'Aligned with planned IITCEE 2027 / IEEE conference submission.',
      'Currently in conceptual & architecture design stage.',
    ],
    techStack: ['PyTorch', 'Optical Flow', 'Multi-Modal Vision', 'Media Forensics'],
    modelType: 'deepfake',
    accentColor: '#38bdf8',
  },
  {
    id: 'misinfo-verification',
    number: 14,
    title: 'Misinformation Verification System',
    shortTitle: 'AI Misinformation Verification',
    tier: 'active',
    category: 'AI & Multi-Agent',
    status: 'Proposed Concept',
    summary:
      'Proposed AI-driven fact-checking pipeline retrieving cross-source evidence to score and explain claim veracity.',
    details: [
      'Decomposes viral claims into atomic verifiable predicates against trusted source graphs.',
      'Designed to output calibrated confidence and transparent citation trails.',
      'Proposed NLP / verification concept.',
    ],
    techStack: ['RAG', 'Fact Verification', 'NLP', 'Citation Scoring'],
    modelType: 'misinfo',
    accentColor: '#38bdf8',
  },
  {
    id: 'ecogram-nexus',
    number: 15,
    title: 'EcoGram Nexus – Live-in-Labs Community Development Project',
    shortTitle: 'EcoGram Nexus (Live-in-Labs)',
    tier: 'active',
    category: 'Community & Live-in-Labs',
    status: 'Community Implementation',
    summary:
      'Field immersion community engineering project in Palakkuruchi, Nagapattinam—led village resource mapping, VCO, transect walks, and problem-tree analysis.',
    details: [
      'Served as Team Lead during Amrita Live-in-Labs field immersion in Palakkuruchi, Nagapattinam.',
      'Conducted participatory Village Context Observation (VCO), transect walks, and problem-tree diagnostics.',
      'Co-designed sustainable water, agriculture, and livelihood intervention blueprints with villagers.',
    ],
    techStack: ['Field Research', 'VCO Mapping', 'Problem-Tree Analysis', 'Team Leadership'],
    modelType: 'ecogram',
    accentColor: '#22c55e',
  },

  // ================= TIER 3: CONCEPT ARCHIVE & PROPOSED IDEAS (16-38) =================
  // --- 16-25: AI/ML & Sustainability Concepts ---
  {
    id: 'concept-human-nav',
    number: 16,
    title: 'Human-Aware Robot Navigation',
    shortTitle: 'Human-Aware Robot Navigation',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Socially compliant mobile robot path planner respecting personal space and human motion intent in crowded corridors.',
    details: ['Models proxemic comfort zones and social force potentials.', 'Plans collision-free trajectories anticipating human yielding.', 'Exploratory concept for indoor service robotics.'],
    techStack: ['ROS 2', 'Social Navigation', 'Costmaps', 'RL'],
    modelType: 'concept_nav',
    accentColor: '#38bdf8',
  },
  {
    id: 'concept-drone-swarm',
    number: 17,
    title: 'Drone-Swarm Disaster Rescue',
    shortTitle: 'Drone-Swarm Disaster Rescue',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Decentralized UAV swarm coordination concept for rapid thermal victim search and relay mapping after disasters.',
    details: ['Distributed frontier coverage under intermittent RF links.', 'Thermal + RGB victim localization with relay handoff.', 'Proposed multi-UAV coordination concept.'],
    techStack: ['Swarm Autonomy', 'UAV', 'Thermal Vision', 'Path Planning'],
    modelType: 'concept_drone',
    accentColor: '#34d399',
  },
  {
    id: 'concept-adaptive-ad',
    number: 18,
    title: 'Adaptive Autonomous Driving',
    shortTitle: 'Adaptive Autonomous Driving',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Context-adaptive driving policy adjusting caution margins smoothly across unstructured, rain, and highway regimes.',
    details: ['Regime detection switching between aggressive defensive and smooth highway modes.', 'Uncertainty-weighted speed & headway regulation.', 'Proposed autonomous driving concept.'],
    techStack: ['CARLA', 'Policy Adaptation', 'Sensor Fusion', 'Control'],
    modelType: 'concept_driving',
    accentColor: '#38bdf8',
  },
  {
    id: 'concept-edge-ai',
    number: 19,
    title: 'Energy-Aware Edge AI',
    shortTitle: 'Energy-Aware Edge AI',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Dynamic neural network early-exit and quantization scheduler minimizing Watts per inference on embedded robotics.',
    details: ['Adaptive model depth selection based on scene complexity and battery budget.', 'Targets Jetson / Raspberry Pi edge accelerators.', 'Proposed embedded optimization concept.'],
    techStack: ['Edge AI', 'Model Quantization', 'Early-Exit Nets', 'Embedded Linux'],
    modelType: 'concept_edge_ai',
    accentColor: '#22c55e',
  },
  {
    id: 'concept-flood-evac',
    number: 20,
    title: 'Flood Evacuation Intelligence',
    shortTitle: 'Flood Evacuation Intelligence',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Real-time flood inundation forecasting coupled with dynamic shelter routing for vulnerable coastal communities.',
    details: ['Combines elevation graphs, rainfall runoff, and road passability.', 'Computes bottleneck-aware evacuation routes.', 'Proposed civic resilience AI concept.'],
    techStack: ['Geospatial Graphs', 'Hydrology ML', 'Routing', 'GIS'],
    modelType: 'concept_flood',
    accentColor: '#38bdf8',
  },
  {
    id: 'concept-crop-stress',
    number: 21,
    title: 'Crop-Stress Prediction',
    shortTitle: 'Crop-Stress Prediction',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Multispectral & soil-telemetry machine learning concept to detect early drought or nutrient stress before yield loss.',
    details: ['Fuses NDVI spectral indices with local microclimate sensors.', 'Generates actionable irrigation alerts for smallholders.', 'Proposed agritech sustainability concept.'],
    techStack: ['Multispectral Vision', 'Time-Series ML', 'IoT Telemetry'],
    modelType: 'concept_crop',
    accentColor: '#22c55e',
  },
  {
    id: 'concept-water-pollution',
    number: 22,
    title: 'Water-Pollution Localization',
    shortTitle: 'Water-Pollution Localization',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Inverse plume dispersion model using sparse mobile/buoy sensors to pinpoint upstream effluent discharge sources.',
    details: ['Bayesian source-term estimation across river network graphs.', 'Guides autonomous surface samplers to high-gradient zones.', 'Proposed environmental sensing concept.'],
    techStack: ['Bayesian Inference', 'Sensor Networks', 'Fluid Graphs'],
    modelType: 'concept_water',
    accentColor: '#06b6d4',
  },
  {
    id: 'concept-wildfire',
    number: 23,
    title: 'Wildfire Detection',
    shortTitle: 'Wildfire Detection',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Early smoke-plume vision and wind-aware spread risk concept for forest perimeter monitoring.',
    details: ['Temporal smoke-vs-cloud discrimination in long-range camera feeds.', 'Couples detection with wind-vector spread estimates.', 'Proposed environmental vision concept.'],
    techStack: ['Computer Vision', 'Temporal CNN', 'Remote Sensing'],
    modelType: 'concept_wildfire',
    accentColor: '#f97316',
  },
  {
    id: 'concept-waste-sorting',
    number: 24,
    title: 'Autonomous Waste Sorting',
    shortTitle: 'Autonomous Waste Sorting',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Vision-guided robotic pick-and-place concept separating plastics, metals, and organics on moving conveyors.',
    details: ['Real-time material classification with conveyor velocity tracking.', 'Suction/gripper grasp pose synthesis.', 'Proposed circular-economy robotics concept.'],
    techStack: ['YOLOv8', 'Robotic Grasping', 'ROS 2', 'Conveyor Sync'],
    modelType: 'concept_waste',
    accentColor: '#22c55e',
  },
  {
    id: 'concept-parking',
    number: 25,
    title: 'Parking Intelligence System',
    shortTitle: 'Parking Intelligence System',
    tier: 'catalog',
    category: 'Proposed AI/Sustainability',
    status: 'Proposed Concept',
    summary: 'Camera-based urban occupancy estimation and low-cruising-emission bay guidance concept.',
    details: ['Lightweight overhead occupancy inference with privacy preservation.', 'Reduces urban search cruising time and congestion.', 'Proposed smart-city mobility concept.'],
    techStack: ['Edge Vision', 'V2I Guidance', 'Smart Mobility'],
    modelType: 'concept_parking',
    accentColor: '#818cf8',
  },

  // --- 26-35: Original Software & AI Engineering Concepts ---
  {
    id: 'concept-semantic-time',
    number: 26,
    title: 'Semantic Time Machine',
    shortTitle: 'Semantic Time Machine',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Intent-indexed codebase history explorer letting engineers query why architectures evolved, not just raw git diffs.',
    details: ['Links commits, PR discussions, and architectural invariants.', 'Enables semantic rollback and causal regression lookup.', 'Original software engineering concept.'],
    techStack: ['AST Analysis', 'Vector Index', 'Git Graph', 'LLM'],
    modelType: 'concept_time',
    accentColor: '#818cf8',
  },
  {
    id: 'concept-memory-decay',
    number: 27,
    title: 'Memory Decay Engine',
    shortTitle: 'Memory Decay Engine',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Biologically inspired forgetting & consolidation layer pruning stale context from long-running AI agent memory stores.',
    details: ['Scores episodic memories by utility, recency, and contradiction.', 'Prevents context-rot and prompt bloat in lifelong agents.', 'Original AI systems concept.'],
    techStack: ['Agent Memory', 'Decay Curves', 'Vector Store', 'Python'],
    modelType: 'concept_decay',
    accentColor: '#a78bfa',
  },
  {
    id: 'concept-bug-hunter',
    number: 28,
    title: 'Invisible Bug Hunter',
    shortTitle: 'Invisible Bug Hunter',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Differential runtime invariant miner catching silent logic bugs that pass unit tests without throwing exceptions.',
    details: ['Synthesizes property-based invariants from execution traces.', 'Flags subtle state drift and silent numerical anomalies.', 'Original verification concept.'],
    techStack: ['Dynamic Analysis', 'Fuzzing', 'Invariant Mining', 'TypeScript'],
    modelType: 'concept_bug',
    accentColor: '#f43f5e',
  },
  {
    id: 'concept-software-evo',
    number: 29,
    title: 'Autonomous Software Evolution Simulator',
    shortTitle: 'Software Evolution Simulator',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Sandbox simulating how multi-team codebases accumulate coupling, tech debt, and refactoring bottlenecks over time.',
    details: ['Models dependency graph entropy under simulated feature velocity.', 'Tests architectural modularity policies before migration.', 'Original software engineering concept.'],
    techStack: ['Dependency Graphs', 'Agent Simulation', 'Metrics'],
    modelType: 'concept_evolution',
    accentColor: '#38bdf8',
  },
  {
    id: 'concept-trust-passport',
    number: 30,
    title: 'Digital Trust Passport',
    shortTitle: 'Digital Trust Passport',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Cryptographically verifiable provenance credential attesting human authorship, AI assistance, and dataset lineage.',
    details: ['Attaches signed tamper-evident manifests to artifacts and media.', 'Preserves privacy via selective disclosure proofs.', 'Original trust & provenance concept.'],
    techStack: ['Cryptography', 'Provenance', 'Verifiable Credentials'],
    modelType: 'concept_passport',
    accentColor: '#34d399',
  },
  {
    id: 'concept-hallucination',
    number: 31,
    title: 'Hallucination Contagion Detector',
    shortTitle: 'Hallucination Contagion Detector',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Multi-agent telemetry monitor tracking how ungrounded claims propagate and amplify across chained LLM agents.',
    details: ['Instruments inter-agent message graphs with grounding provenance tags.', 'Halts cascading fabrication loops before tool execution.', 'Original multi-agent safety concept.'],
    techStack: ['Multi-Agent AI', 'Grounding Graphs', 'Observability'],
    modelType: 'concept_hallucination',
    accentColor: '#f59e0b',
  },
  {
    id: 'concept-permission-compiler',
    number: 32,
    title: 'Permission Intelligence Compiler',
    shortTitle: 'Permission Intelligence Compiler',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Static analyzer compiling natural-language security policies into minimal least-privilege IAM & tool-call capabilities.',
    details: ['Detects over-broad agent tool scopes before deployment.', 'Generates auditable capability manifests automatically.', 'Original AI security tooling concept.'],
    techStack: ['Static Analysis', 'Capability Security', 'Policy DSL'],
    modelType: 'concept_permission',
    accentColor: '#a78bfa',
  },
  {
    id: 'concept-synthetic-audit',
    number: 33,
    title: 'Synthetic Data Contamination Auditor',
    shortTitle: 'Synthetic Data Auditor',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Statistical auditor detecting AI-generated model-collapse contamination and benchmark leakage inside training corpora.',
    details: ['Measures distributional tail-loss and watermark/perplexity signatures.', 'Protects downstream models from recursive synthetic degradation.', 'Original ML data quality concept.'],
    techStack: ['Statistical ML', 'Data Auditing', 'PyTorch'],
    modelType: 'concept_synthetic',
    accentColor: '#f43f5e',
  },
  {
    id: 'concept-self-healing-api',
    number: 34,
    title: 'Self-Healing API Ecosystem',
    shortTitle: 'Self-Healing API Ecosystem',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Schema-aware runtime adapter automatically synthesizing safe compatibility shims when upstream APIs drift.',
    details: ['Detects breaking payload changes via contract telemetry.', 'Generates sandbox-tested adapter transforms with human sign-off.', 'Original systems resilience concept.'],
    techStack: ['TypeScript', 'OpenAPI', 'Contract Testing', 'Adapters'],
    modelType: 'concept_api',
    accentColor: '#34d399',
  },
  {
    id: 'concept-repro-guardian',
    number: 35,
    title: 'Scientific Reproducibility Guardian',
    shortTitle: 'Reproducibility Guardian',
    tier: 'catalog',
    category: 'Software Engineering Concepts',
    status: 'Proposed Concept',
    summary: 'Automated experiment auditor verifying seed determinism, dependency pins, and metric provenance across ML papers.',
    details: ['Captures environment hashes, random seeds, and data splits.', 'Flags silent non-determinism before publication.', 'Original scientific tooling concept.'],
    techStack: ['MLOps', 'Determinism', 'Containers', 'Python'],
    modelType: 'concept_repro',
    accentColor: '#38bdf8',
  },

  // --- 36-38: Robotics & HRI Research Concepts (Potential KAIST URP Directions) ---
  {
    id: 'concept-hand-dataset',
    number: 36,
    title: 'Multimodal Hand Interaction Dataset Collection',
    shortTitle: 'Multimodal Hand Interaction Dataset',
    tier: 'catalog',
    category: 'Robotics & HRI (KAIST URP)',
    status: 'Proposed Concept',
    summary: 'Potential KAIST URP direction capturing synchronized RGB-D, tactile force, and kinematic hand-object manipulation data for Physical AI.',
    details: ['Synchronizes multi-view vision, wrist kinematics, and contact haptics.', 'Supports dexterous imitation learning and tactile policy transfer.', 'Proposed Robotics & HRI research direction (KAIST URP).'],
    techStack: ['Physical AI', 'Haptics', 'RGB-D Vision', 'Dexterous Manipulation'],
    modelType: 'concept_hand_data',
    accentColor: '#38bdf8',
  },
  {
    id: 'concept-motion-synthesis',
    number: 37,
    title: 'Generative Motion Synthesis for Expressive Robots',
    shortTitle: 'Generative Expressive Robot Motion',
    tier: 'catalog',
    category: 'Robotics & HRI (KAIST URP)',
    status: 'Proposed Concept',
    summary: 'Potential KAIST URP direction generating natural, communicative whole-body robot gestures conditioned on speech and social context.',
    details: ['Diffusion/flow-based trajectory synthesis respecting joint torque and smoothness limits.', 'Aligns non-verbal affective posture with conversational intent.', 'Proposed Robotics & HRI research direction (KAIST URP).'],
    techStack: ['Diffusion Policies', 'Kinematics', 'HRI', 'MuJoCo'],
    modelType: 'concept_motion_gen',
    accentColor: '#818cf8',
  },
  {
    id: 'concept-haptic-hri',
    number: 38,
    title: 'Human-Robot Haptic Interaction Generation',
    shortTitle: 'Human-Robot Haptic Interaction',
    tier: 'catalog',
    category: 'Robotics & HRI (KAIST URP)',
    status: 'Proposed Concept',
    summary: 'Potential KAIST URP direction synthesizing safe, intuitive physical contact and compliant force feedback during human-robot collaboration.',
    details: ['Models human impedance adaptation during co-manipulation tasks.', 'Generates compliant admittance/force profiles for physical safety.', 'Proposed Robotics & HRI research direction (KAIST URP).'],
    techStack: ['Haptic Control', 'Impedance Control', 'Physical HRI', 'ROS 2'],
    modelType: 'concept_haptic_hri',
    accentColor: '#34d399',
  },
];

// Keep backwards-compatible alias for ResumeModal / imports
export const SELECTED_PROJECTS = ALL_PROJECTS.filter((p) => p.tier === 'core');

export const RESEARCH_MILESTONES: ResearchItem[] = [
  {
    id: 'idc-robocon',
    year: '2026',
    venue: 'Institute of Science Tokyo · Japan',
    title: 'IDC Robocon 2026',
    role: 'International Robotics Competitor',
    description:
      'Represented India internationally in Tokyo—built Raspberry Pi 5 + Camera Module 3 autonomous hardware running MobileNetV3 classification, RPR-220 line following, and PCA9685 servo ball handling.',
    tag: 'INTERNATIONAL ROBOTICS',
  },
  {
    id: 'deepfake-ieee',
    year: '2027 Target',
    venue: 'IITCEE 2027 / IEEE Conference',
    title: 'Physics-Informed Deepfake Detection',
    role: 'Lead Author · Multi-Modal Vision',
    description:
      'Deterministic multi-modal video deepfake detection architecture fusing optical-flow physical consistency constraints with spatial-temporal artifact descriptors.',
    tag: 'IEEE TARGET',
  },
  {
    id: 'cyberswarm-mtd',
    year: 'Manuscript',
    venue: 'Q1 Peer-Reviewed Journal',
    title: 'CyberSwarm-MTD',
    role: 'Primary Researcher · Edge Security',
    description:
      'Risk-aware swarm-intelligence adaptive Moving Target Defense framework balancing attack-surface mutation with strict disruption-budget constraints.',
    tag: 'Q1 JOURNAL',
  },
  {
    id: 'smart-mobility',
    year: 'Winner',
    venue: 'National Level Hackathon · Team ZeroCollision',
    title: 'Smart Mobility Summit & Virtual Vahana',
    role: 'National Winner & 3rd Prize',
    description:
      'Awarded National Hackathon Winner and 3rd Prize for real-time V2X collision avoidance and intelligent urban mobility simulation with Team ZeroCollision.',
    tag: 'NATIONAL WINNER',
  },
  {
    id: 'techfest-ev-oracle',
    year: 'Finalist',
    venue: 'Techfest IIT Bombay',
    title: 'EV-ORACLE DYNAMIC',
    role: 'National EV Infrastructure System',
    description:
      'Geospatial EV charging demand forecasting and dynamic grid-aware siting engine built for national-scale highway electrification planning.',
    tag: 'IIT BOMBAY',
  },
];

export const AWARDS_AND_HONORS: AwardItem[] = [
  {
    id: 'award-idc',
    badge: 'TOKYO · 2026',
    title: 'IDC Robocon 2026',
    subtitle: 'Institute of Science Tokyo, Japan',
    detail: 'International Robotics Design Contest Competitor',
  },
  {
    id: 'award-mobility',
    badge: 'NATIONAL WINNER',
    title: 'Smart Mobility Summit / Virtual Vahana',
    subtitle: 'Team ZeroCollision · 3rd Prize & Winner',
    detail: 'Real-time V2X safety & intelligent transportation simulation',
  },
  {
    id: 'award-solvathon',
    badge: 'ELITE INNOVATOR',
    title: 'Solvathon Champion & Amrita Inno Spark 2K26',
    subtitle: 'National Innovation Recognition',
    detail: 'High-impact applied engineering & rapid prototyping honors',
  },
  {
    id: 'award-acm',
    badge: 'RESEARCH & ACM',
    title: 'ACM Member & Amrita Smart Labs / Live-in-Labs',
    subtitle: 'Applied Field & Autonomous Systems Research',
    detail: 'Palakkuruchi EcoGram Nexus Team Lead & Smart Labs researcher',
  },
];

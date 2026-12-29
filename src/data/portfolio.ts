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

export type ProjectFilterCategory =
  | 'All'
  | 'Autonomous & EV'
  | 'Multi-Agent AI'
  | 'Robotics & Research';

export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  filterGroups: Exclude<ProjectFilterCategory, 'All'>[];
  title: string;
  subtitle: string;
  summary: string;
  metrics: { label: string; value: string }[];
  architecture: string[];
  stack: string[];
  githubUrl: string;
  demoUrl?: string;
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
  role: 'AI, Robotics & Autonomous Systems Engineer',
  availability: 'AVAILABLE FOR SUMMER 2027 RESEARCH & AI/ROBOTICS ROLES',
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
    "Hi! Welcome to Sivakarthik Baskar's portfolio. I'm your interactive guide — let's explore his work in AI, robotics, autonomous vehicles, and research together. Scroll down to dive in, or click me anytime to chat!",
  spokenIntroTa:
    'வணக்கம்! சிவகார்த்திக் பாஸ்கரின் போர்ட்ஃபோலியோவுக்கு வரவேற்கிறேன். நான் உங்களுக்கான இன்டராக்டிவ் ரோபோட். ஏஐ, ரோபோடிக்ஸ், ஆட்டோனாமஸ் வாகனங்கள் மற்றும் இவரோட ஆராய்ச்சிப் பணிகளை ஒன்றாகப் பார்க்கலாம். கீழே ஸ்க்ரோல் பண்ணுங்க, இல்லனா என்கிட்ட நேரடியா பேசுங்க!',
};

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'showcase', label: 'Showcase' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'contact', label: 'Contact' },
] as const;

export const ABOUT_CONTENT = {
  eyebrow: '01 // ENGINEERING PROFILE',
  heading: 'Bridging physical robotics, real-time autonomy, and multi-agent intelligence.',
  bioLines: [
    'B.Tech Computer Science & Engineering undergraduate at Amrita Vishwa Vidyapeetham with an AI/ML minor (9.20 CGPA), designing full-stack intelligent systems from embedded electromechanical actuators to multi-agent reasoning engines.',
    'Focused on autonomous vehicles, intelligent transportation systems, digital twin simulation in CARLA & ROS 2, and resilient physical robotics validated under real-world constraints.',
  ],
  metrics: [
    {
      value: 9.2,
      decimals: 2,
      displayLabel: '9.20',
      sublabel: 'B.Tech CSE · AI/ML Minor CGPA',
    },
    {
      value: 2026,
      decimals: 0,
      displayLabel: "IDC Robocon '26",
      sublabel: 'Tokyo, Japan · Robotics',
    },
    {
      value: null,
      displayLabel: 'IEEE / Q1',
      sublabel: 'Peer-Reviewed Research',
    },
    {
      value: null,
      displayLabel: 'National Winner',
      sublabel: 'Smart Mobility Hackathon',
    },
  ] satisfies MetricItem[],
  stackCategories: [
    {
      title: 'AI & Vision',
      items: ['PyTorch', 'OpenCV', 'YOLOv8', 'MediaPipe'],
    },
    {
      title: 'Robotics & Simulation',
      items: ['ROS 2 Jazzy', 'CARLA', 'Gazebo', 'MuJoCo', 'Fusion 360'],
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
    'YOLOv8',
    'OpenCV',
    'MuJoCo',
    'Gazebo',
    'MediaPipe',
  ],
  marqueeRowTwo: [
    'Python',
    'C++',
    'TypeScript',
    'React Three Fiber',
    'Playwright',
    'n8n',
    'Fusion 360',
    'Electron.js',
  ],
};

export const FLAGSHIP_SHOWCASE = {
  eyebrow: '02 // FLAGSHIP DIGITAL TWIN ARCHITECTURE',
  title: 'Dynamic Conductive Charging Framework',
  subtitle:
    'CARLA Digital Twin simulation of a side-extending pantograph and segmented V2I EV road rail engineered for uninterrupted highway energy transfer.',
  frameCount: 90,
  framePathTemplate: '/frames/frame_{index}.webp',
  beats: [
    {
      id: 'beat-1',
      tag: '01 / ACTUATION KINEMATICS',
      title: 'Side-Extending Pantograph Engagement',
      description:
        'A vehicle-mounted lateral collector deploys smoothly at highway speeds, dynamically compensating for lane-keeping drift and suspension roll inside CARLA.',
      metric: '97.64% Contact Ratio · N = 500 Runs',
      range: [0.1, 0.35],
    },
    {
      id: 'beat-2',
      tag: '02 / V2I SEGMENTED RAIL',
      title: 'Safety-Gated Road Energization',
      description:
        'Roadway rail segments energize exclusively under verified vehicle footprint alignment via low-latency V2I handshakes, eliminating exposed live conductors.',
      metric: 'Segmented V2I Rail · Zero Open-Arc Faults',
      range: [0.4, 0.65],
    },
    {
      id: 'beat-3',
      tag: '03 / THERMAL & POWER MPC',
      title: '1 Hz SLSQP Model Predictive Control',
      description:
        'Convexified SLSQP thermal and current-scheduling MPC balances battery state-of-charge gain against contact strip Joule heating across variable traffic.',
      metric: '1 Hz SLSQP MPC · Real-Time Thermal Guard',
      range: [0.7, 0.95],
    },
  ] satisfies ShowcaseBeat[],
};

export const PROJECT_FILTERS: ProjectFilterCategory[] = [
  'All',
  'Autonomous & EV',
  'Multi-Agent AI',
  'Robotics & Research',
];

export const SELECTED_PROJECTS: ProjectItem[] = [
  {
    id: 'dccf-carla',
    index: '01',
    category: 'Autonomous Vehicles & V2I',
    filterGroups: ['Autonomous & EV', 'Robotics & Research'],
    title: 'Dynamic Conductive Charging (CARLA Digital Twin)',
    subtitle: 'Side-extending pantograph & segmented rail V2I EV charging architecture',
    summary:
      'High-fidelity co-simulation framework in CARLA modeling lateral pantograph actuation, V2I segment energization logic, and 1 Hz SLSQP Model Predictive Control for thermal-safe dynamic EV charging.',
    metrics: [
      { label: 'Contact Ratio', value: '97.64%' },
      { label: 'Monte Carlo Runs', value: 'N = 500' },
      { label: 'MPC Loop Rate', value: '1 Hz SLSQP' },
    ],
    architecture: [
      'Lateral kinematic collector arm tracks segmented ground rail offsets across curved urban and highway CARLA maps.',
      'V2I state-machine authorizes discrete 12 m road segments only while authenticated vehicle chassis covers the pad.',
      'SLSQP Model Predictive Controller regulates charging current against contact thermal ceilings and battery SoC targets.',
    ],
    stack: ['CARLA', 'Python', 'SciPy SLSQP', 'V2I Telemetry', 'ROS 2'],
    githubUrl: 'https://github.com/Sivakarthik-sk',
  },
  {
    id: 'siva-assistant',
    index: '02',
    category: 'Multi-Agent AI Systems',
    filterGroups: ['Multi-Agent AI'],
    title: 'SIVA — Self-Improving Virtual Assistant',
    subtitle: 'Local multi-agent autonomous AI orchestration engine',
    summary:
      'Privacy-first local orchestration engine uniting browser automation, workflow pipelines, and multi-model LLM routing to plan, execute, and iteratively refine multi-step engineering and desktop tasks.',
    metrics: [
      { label: 'Execution Runtime', value: '100% Local' },
      { label: 'Model Routing', value: 'DeepSeek + Qwen' },
      { label: 'Automation', value: 'Playwright + n8n' },
    ],
    architecture: [
      'Hierarchical planner-executor-critic loop decomposes ambiguous user goals into verifiable tool invocations.',
      'Playwright headless/headed browser workers execute web interactions while n8n handles deterministic webhook triggers.',
      'Self-improvement memory logs failed tool traces and synthesizes reusable skill patches for recurring workflows.',
    ],
    stack: ['Python', 'TypeScript', 'Playwright', 'n8n', 'DeepSeek', 'Qwen'],
    githubUrl: 'https://github.com/Sivakarthik-sk',
  },
  {
    id: 'sentinel-x',
    index: '03',
    category: 'Autonomous Cyber Defense',
    filterGroups: ['Multi-Agent AI'],
    title: 'SENTINEL-X',
    subtitle: 'Multi-agent autonomous cyber threat investigation framework',
    summary:
      'Autonomous SOC triage and threat investigation pipeline combining supervised anomaly detection, provenance graph attack-path reconstruction, and confidence-calibrated risk scoring.',
    metrics: [
      { label: 'Detection Core', value: 'ML + Graph' },
      { label: 'Triage Mode', value: 'Multi-Agent' },
      { label: 'Scoring', value: 'Confidence-Aware' },
    ],
    architecture: [
      'Telemetry ingestion normalizes host process trees, network flows, and auth events into a temporal provenance graph.',
      'Specialized investigation agents correlate lateral movement edges and reconstruct causal MITRE ATT&CK chains.',
      'Confidence-aware risk scorer surfaces calibrated remediation playbooks with explicit evidence attribution.',
    ],
    stack: ['Python', 'PyTorch', 'NetworkX', 'Multi-Agent LLM', 'FastAPI'],
    githubUrl: 'https://github.com/Sivakarthik-sk',
  },
  {
    id: 'vru-crossing',
    index: '04',
    category: 'Spatiotemporal Prediction',
    filterGroups: ['Autonomous & EV', 'Robotics & Research'],
    title: 'VRU Crossing Behaviour Prediction',
    subtitle: 'Bayesian spatiotemporal graph architecture for heterogeneous traffic',
    summary:
      'Probabilistic pedestrian and Vulnerable Road User (VRU) intent forecasting model built for unstructured, high-density Indian traffic using social interaction graphs and uncertainty quantification.',
    metrics: [
      { label: 'Architecture', value: 'Bayesian ST-GNN' },
      { label: 'Target Domain', value: 'Mixed Traffic' },
      { label: 'Output', value: 'Calibrated Intent' },
    ],
    architecture: [
      'Constructs dynamic ego-centric interaction graphs capturing vehicle-pedestrian gap acceptance and group herding cues.',
      'Bayesian variational layers propagate epistemic uncertainty into multi-horizon crossing probability envelopes.',
      'Designed for downstream planner integration where conservative safety margins depend on predictive variance.',
    ],
    stack: ['PyTorch', 'OpenCV', 'YOLOv8', 'Graph Neural Nets', 'Python'],
    githubUrl: 'https://github.com/Sivakarthik-sk',
  },
];

export const RESEARCH_MILESTONES: ResearchItem[] = [
  {
    id: 'idc-robocon',
    year: '2026',
    venue: 'Institute of Science Tokyo · Japan',
    title: 'IDC Robocon 2026',
    role: 'International Robotics Competitor',
    description:
      'Selected for the International Design Contest (IDC Robocon) in Tokyo — rapid cross-cultural mechanical design, embedded actuation, and autonomous competition strategy.',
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
      'Swarm-intelligence adaptive Moving Target Defense framework dynamically mutating attack surfaces across decentralized edge compute clusters.',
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
    detail: 'Peer-reviewed AI/robotics research and field deployment',
  },
];

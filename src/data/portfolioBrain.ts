import {
  ABOUT_CONTENT,
  ALL_PROJECTS,
  AWARDS_AND_HONORS,
  FLAGSHIP_SHOWCASE,
  PORTFOLIO_PROFILE,
  RESEARCH_MILESTONES,
  ROAD_TO_GERMANY_2028,
} from './portfolio';
import type { LanguageCode } from '../store/useSceneStore';

export type BrainTopic =
  | 'germany2028'
  | 'dccf'
  | 'vru'
  | 'av_trajectory'
  | 'agentos'
  | 'cyberswarm'
  | 'robocon'
  | 'yolo'
  | 'sentinel'
  | 'physical_ai'
  | 'viasat'
  | 'ecogram'
  | 'kaist_urp'
  | 'status_honesty'
  | 'concept_archive'
  | 'skills'
  | 'education'
  | 'contact'
  | 'awards'
  | 'about'
  | 'resume'
  | 'github'
  | 'projects';

export interface BotActionChip {
  label: string;
  labelTa?: string;
  type: 'scroll' | 'link' | 'modal';
  target: string;
}

export interface ChatHistoryTurn {
  role: 'user' | 'bot';
  text: string;
}

export interface BotResponse {
  reply: string;
  speechText: string;
  mood: 'talk' | 'happy' | 'focused';
  topic?: BrainTopic;
  source: 'ai' | 'local';
  actions: BotActionChip[];
}

let lastTopic: BrainTopic | null = null;

export function resetBrainMemory() {
  lastTopic = null;
}

const SYNONYM_MAP: Record<string, string[]> = {
  germany: ['germany2028', 'tu9', 'rwth', 'aachen', 'tum', 'ms', '2028'],
  rwth: ['germany2028', 'aachen', 'tu9', '2028'],
  aachen: ['germany2028', 'rwth', 'tu9', '2028'],
  tu9: ['germany2028', 'rwth', 'aachen', '2028'],
  ms: ['germany2028', 'masters', '2028'],
  ev: ['dccf', 'carla', 'pantograph', 'charging', 'rail', 'v2i'],
  charging: ['dccf', 'pantograph', 'ev', 'carla', 'rail'],
  robot: ['robocon', 'tokyo', 'ros2', 'robotics'],
  tokyo: ['robocon', 'idc', 'japan'],
  cyber: ['cyberswarm', 'sentinel', 'viasat', 'security', 'mtd'],
  marks: ['education', 'cgpa', '9.20', 'amrita'],
  gpa: ['education', 'cgpa', '9.20', 'amrita'],
  hire: ['contact', 'internship', '2028', 'recruit', 'email', 'phone'],
  phone: ['contact', 'mobile', 'call', 'whatsapp'],
  yaar: ['about', 'who', 'sivakarthik'],
  thittam: ['projects', 'dccf', 'agentos'],
  thodarbu: ['contact', 'email', 'phone'],
};

function bigrams(str: string): string[] {
  const s = str.toLowerCase();
  if (s.length < 2) return [s];
  const res: string[] = [];
  for (let i = 0; i < s.length - 1; i++) {
    res.push(s.slice(i, i + 2));
  }
  return res;
}

function diceSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const bgA = bigrams(a);
  const bgB = bigrams(b);
  const counts = new Map<string, number>();
  for (const g of bgA) counts.set(g, (counts.get(g) ?? 0) + 1);
  let matches = 0;
  for (const g of bgB) {
    const c = counts.get(g) ?? 0;
    if (c > 0) {
      matches++;
      counts.set(g, c - 1);
    }
  }
  return (2 * matches) / (bgA.length + bgB.length);
}

interface TopicRule {
  topic: BrainTopic;
  phrases: string[];
  keywords: string[];
  weight: number;
  build: (lang: LanguageCode, isFollowUp: boolean) => Omit<BotResponse, 'source'>;
}

const TOPIC_RULES: TopicRule[] = [
  {
    topic: 'germany2028',
    weight: 1.35,
    phrases: [
      '2028 goal',
      '2028 ms',
      'germany ms',
      'rwth aachen',
      'tu9',
      'tu munich',
      'road to germany',
      'ஜெர்மனி',
    ],
    keywords: ['germany', 'tu9', 'rwth', 'aachen', 'munich', '2028', 'masters', 'cohort'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'சிவகார்த்திக் 2028-ல் ஜெர்மனியின் TU9 மற்றும் RWTH Aachen பல்கலைக்கழகங்களில் (Transportation Systems / Intelligent Systems) எம்.எஸ். சேர்க்கையை இலக்காகக் கொண்டுள்ளார். 6 Core ஆராய்ச்சித் திட்டங்கள் இந்த விண்ணப்பத்தின் முக்கியத் தூண்களாக உள்ளன.'
          : `Sivakarthik is targeting Winter/Summer 2028 MS Entry in Germany across the TU9 Alliance and RWTH Aachen (e.g., Transportation Systems at TUM, Transport Engineering / Human-Centered Intelligent Systems at RWTH Aachen, TU Berlin & LMU). The 6 Core Research Projects anchor this 2028 MS dossier.`;
      return {
        reply,
        speechText:
          lang === 'ta'
            ? 'சிவகார்த்திக் 2028-ல் ஜெர்மனியில் உள்ள TU9 மற்றும் RWTH Aachen பல்கலைக்கழகங்களில் எம்.எஸ். படிக்கத் தயாராகி வருகிறார்.'
            : 'Sivakarthik is targeting 2028 MS entry in Germany across TU9 universities and RWTH Aachen, anchored by his 6 core autonomous systems and robotics projects.',
        mood: 'happy',
        topic: 'germany2028',
        actions: [
          { label: 'Core 6 Projects', labelTa: 'முக்கிய 6 திட்டங்கள்', type: 'scroll', target: '[data-section="projects"]' },
          { label: 'DCCF Animated Showcase', labelTa: 'DCCF அனிமேஷன்', type: 'scroll', target: '[data-section="showcase"]' },
        ],
      };
    },
  },
  {
    topic: 'status_honesty',
    weight: 1.35,
    phrases: [
      'actually built vs proposed',
      'built vs proposed',
      'implemented vs proposed',
      'which projects are built',
      'are all 38 implemented',
    ],
    keywords: ['built', 'proposed', 'completed', 'status', 'real', 'concept', 'archive'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'வெளிப்படைத்தன்மையுடன்: IDC Robocon 2026 (#6) மற்றும் EcoGram Nexus (#15) நடைமுறைப்படுத்தப்பட்டவை; DCCF (#1), VRU (#2), YOLO IRUVD (#7) மற்றும் CyberSwarm-MTD (#5) செயலில் உள்ள ஆராய்ச்சிகள்; #16–#38 மற்றும் #3, #4, #9 ஆகியவை எதிர்கால முன்மொழியப்பட்ட கருத்துக்கள்.'
          : `In strict academic transparency: IDC Robocon 2026 (#6) and EcoGram Nexus (#15) are practical/community implementations; DCCF (#1), VRU Rolling-Gap (#2), CyberSwarm-MTD (#5), and YOLO IRUVD (#7) are active research/development; while #3, #4, #9, and Concept Archive items #16–#38 are honestly labeled as Proposed Concepts / Research Directions.`;
      return {
        reply,
        speechText:
          lang === 'ta'
            ? 'IDC Robocon மற்றும் EcoGram நடைமுறைப்படுத்தப்பட்டவை; DCCF, VRU மற்றும் CyberSwarm செயலில் உள்ள ஆராய்ச்சிகள்; #16 முதல் #38 வரை முன்மொழியப்பட்ட கருத்துக்கள்.'
            : 'IDC Robocon and EcoGram are practical implementations; DCCF, VRU, CyberSwarm, and YOLO IRUVD are active research; and items 16 through 38 are honestly tagged as proposed concepts.',
        mood: 'focused',
        topic: 'status_honesty',
        actions: [
          { label: 'View Concept Archive', labelTa: 'கருத்துக்கள் காப்பகம்', type: 'scroll', target: '[data-section="projects"]' },
        ],
      };
    },
  },
  {
    topic: 'dccf',
    weight: 1.3,
    phrases: [
      'tell me about dccf',
      'about dccf',
      'dynamic conductive charging',
      'carla digital twin',
      'side extending pantograph',
    ],
    keywords: ['dccf', 'carla', 'pantograph', 'slsqp', 'v2i', 'charging', 'ev', 'rail', 'matlab'],
    build: (lang, isFollowUp) => {
      const reply = isFollowUp
        ? `Under the hood, DCCF (#1) uses CARLA & MATLAB/Simulink co-simulation, Python, SciPy SLSQP, and ROS 2 V2I state-machines—deploying a side-mounted lateral pantograph onto discrete roadside rail segments (~50 kW net / 54.26 kW grid-ref simulated target).`
        : lang === 'ta'
          ? 'Dynamic Conductive Charging (DCCF #1) என்பது CARLA & MATLAB சிமுலேஷன் மூலம் பக்கவாட்டு பாண்டோகிராஃப் மற்றும் V2I சாலை ரெயில்களை இணைத்து EV சார்ஜிங்கை ஆய்வு செய்யும் முதன்மைத் திட்டமாகும்.'
          : `${FLAGSHIP_SHOWCASE.title} (#1, Research / Active Development) models a side-mounted extending pantograph connecting EVs to segmented roadside conductive rails via V2I handshake, simulated in CARLA and MATLAB (~50 kW net / 54.26 kW grid-ref target).`;
      return {
        reply,
        speechText: reply,
        mood: 'focused',
        topic: 'dccf',
        actions: [
          { label: 'DCCF Animated Showcase', labelTa: 'DCCF அனிமேஷன்', type: 'scroll', target: '[data-section="showcase"]' },
          { label: 'Inspect DCCF 3D Model', labelTa: 'DCCF 3D மாதிரி', type: 'modal', target: 'project:dccf-ev' },
        ],
      };
    },
  },
  {
    topic: 'vru',
    weight: 1.25,
    phrases: ['vru crossing', 'rolling gap', 'pedestrian group', 'indian traffic'],
    keywords: ['vru', 'pedestrian', 'rolling', 'bayesian', 'spatiotemporal', 'hut', 'smart'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? 'Bayesian Spatiotemporal Graph VRU Prediction (#2, SMART / HuT Labs) என்பது இந்திய சாலைகளில் பாதசாரி குழுக்களின் rolling-gap கடக்கும் நடத்தையை GNN மற்றும் pose estimation மூலம் கணிக்கும் செயலில் உள்ள ஆராய்ச்சியாகும்.'
          : `Core Project #2 (SMART / HuT Labs, Active Development) predicts socially influenced rolling-gap crossing behavior in pedestrian groups under heterogeneous Indian traffic using Bayesian spatiotemporal GNNs and pose estimation.`,
      speechText:
        'Core project 2 at SMART and HuT Labs predicts socially influenced rolling-gap crossing behavior in Indian traffic using Bayesian spatiotemporal graph networks.',
      mood: 'focused',
      topic: 'vru',
      actions: [
        { label: 'Inspect VRU 3D Model', type: 'modal', target: 'project:vru-rolling-gap' },
      ],
    }),
  },
  {
    topic: 'agentos',
    weight: 1.3,
    phrases: ['agentos', 'mara algorithm', 'disaster environments', 'consequence aware memory'],
    keywords: ['agentos', 'mara', 'disaster', 'consequence', 'vla', 'vlm'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? 'AGENTOS (#4, Research Concept) என்பது பேரிடர் சூழல்களில் மல்டிமோடல் உணர்தல், RL, Bayesian நிச்சயமற்ற தன்மை மற்றும் MARA அல்காரிதத்தைப் பயன்படுத்தி செயல்படும் அறிவாற்றல் கட்டமைப்பாகும்.'
          : `AGENTOS (#4, Research Concept) is a consequence-aware memory and active intelligence framework for dynamic disaster rescue—combining multimodal perception, RL, Bayesian uncertainty, and the proposed MARA decision algorithm.`,
      speechText:
        'AGENTOS is a consequence-aware memory and active intelligence research concept for disaster rescue, featuring the proposed MARA algorithm.',
      mood: 'focused',
      topic: 'agentos',
      actions: [
        { label: 'Inspect AGENTOS 3D', type: 'modal', target: 'project:agentos-mara' },
      ],
    }),
  },
  {
    topic: 'yolo',
    weight: 1.25,
    phrases: ['yolo iruvd', 'indian road traffic', 'vehicle detection'],
    keywords: ['yolo', 'iruvd', '4000', '14', 'cuda', 'detection'],
    build: () => ({
      reply: `Project #7 (Research / Development) trains YOLO on the IRUVD dataset (~4,000 images across 14 Indian road vehicle classes) using PyTorch and CUDA for heterogeneous traffic perception.`,
      speechText:
        'Project 7 trains YOLO on the IRUVD dataset with roughly 4,000 images across 14 Indian vehicle classes using PyTorch and CUDA.',
      mood: 'focused',
      topic: 'yolo',
      actions: [
        { label: 'Inspect YOLO IRUVD 3D', type: 'modal', target: 'project:yolo-iruvd' },
      ],
    }),
  },
  {
    topic: 'ecogram',
    weight: 1.25,
    phrases: ['ecogram', 'live in labs', 'palakkuruchi', 'nagapattinam'],
    keywords: ['ecogram', 'palakkuruchi', 'nagapattinam', 'vco', 'transect', 'village'],
    build: () => ({
      reply: `EcoGram Nexus (#15, Community Implementation) was a Live-in-Labs project in Palakkuruchi, Nagapattinam where Sivakarthik served as Team Lead for village resource mapping, Village Context Observation (VCO), transect walks, and problem-tree analysis.`,
      speechText:
        'EcoGram Nexus is a Live-in-Labs community implementation in Palakkuruchi, Nagapattinam, where Sivakarthik served as Team Lead for village mapping and VCO.',
      mood: 'happy',
      topic: 'ecogram',
      actions: [
        { label: 'Inspect EcoGram 3D', type: 'modal', target: 'project:ecogram-nexus' },
      ],
    }),
  },
  {
    topic: 'viasat',
    weight: 1.25,
    phrases: ['viasat', 'ka-sat', 'ka sat'],
    keywords: ['viasat', 'kasat', 'satellite', '2022', 'acidrain'],
    build: () => ({
      reply: `Project #10 (Academic Case Study) is a cybersecurity post-mortem of the 2022 Viasat KA-SAT satellite cyberattack, examining its management-plane attack mechanisms, wiper spillover, and ground-segment defense lessons.`,
      speechText:
        'Project 10 is an academic cybersecurity case study analyzing the 2022 Viasat KA-SAT cyberattack mechanisms and defensive lessons.',
      mood: 'focused',
      topic: 'viasat',
      actions: [
        { label: 'Inspect Viasat 3D', type: 'modal', target: 'project:viasat-kasat' },
      ],
    }),
  },
  {
    topic: 'kaist_urp',
    weight: 1.25,
    phrases: ['kaist urp', 'hand interaction dataset', 'haptic interaction', 'generative motion'],
    keywords: ['kaist', 'urp', 'haptic', 'hand', 'hri', '36', '37', '38'],
    build: () => ({
      reply: `Items #36–#38 in the Concept Archive are proposed Robotics & HRI research directions (potential KAIST URP ideas): #36 Multimodal Hand Interaction Dataset Collection, #37 Generative Motion Synthesis for Expressive Robots, and #38 Human-Robot Haptic Interaction Generation.`,
      speechText:
        'Items 36 to 38 are proposed Robotics and HRI research directions covering multimodal hand datasets, generative expressive motion, and human-robot haptic interaction.',
      mood: 'focused',
      topic: 'kaist_urp',
      actions: [
        { label: 'Open Concept Archive', type: 'scroll', target: '[data-section="projects"]' },
      ],
    }),
  },
  {
    topic: 'sentinel',
    weight: 1.25,
    phrases: ['sentinel x', 'sentinel-x', 'cyber threat'],
    keywords: ['sentinel', 'threat', 'soc', 'mitre'],
    build: () => ({
      reply: `SENTINEL-X (#8, Course Project Concept) is an evidence-grounded multi-agent autonomous cyber threat investigation and response concept that evolved from earlier AI Cyber Defence coursework (#11).`,
      speechText:
        'SENTINEL-X is a course project concept for evidence-grounded multi-agent autonomous cyber threat investigation and response.',
      mood: 'focused',
      topic: 'sentinel',
      actions: [
        { label: 'Inspect SENTINEL-X 3D', type: 'modal', target: 'project:sentinel-x-concept' },
      ],
    }),
  },
  {
    topic: 'cyberswarm',
    weight: 1.25,
    phrases: ['cyberswarm', 'moving target defense'],
    keywords: ['cyberswarm', 'mtd', 'swarm', 'edge', 'disruption'],
    build: () => ({
      reply: `CyberSwarm-MTD (#5, Cybersecurity Research) is a Core 6 project for decentralized edge-network protection using risk-aware swarm Moving Target Defense under disruption-budget constraints, evaluated via Monte Carlo simulations for a planned journal extension.`,
      speechText:
        'CyberSwarm-MTD is a core cybersecurity research project using risk-aware swarm moving target defense for decentralized edge networks.',
      mood: 'focused',
      topic: 'cyberswarm',
      actions: [
        { label: 'Inspect CyberSwarm 3D', type: 'modal', target: 'project:cyberswarm-mtd' },
      ],
    }),
  },
  {
    topic: 'robocon',
    weight: 1.25,
    phrases: ['idc robocon', 'tokyo', 'raspberry pi 5', 'mobilenetv3'],
    keywords: ['robocon', 'idc', 'tokyo', 'japan', 'rpr-220', 'pca9685', 'hardware'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? 'IDC Robocon 2026 (#6) ஜப்பானின் டோக்கியோவில் இந்தியாவைப் பிரதிநிதித்துவப்படுத்தி Raspberry Pi 5, Camera Module 3, MobileNetV3, RPR-220 மற்றும் PCA9685 சர்வோக்களுடன் உருவாக்கப்பட்ட தன்னாட்சி ரோபோடிக்ஸ் அமைப்பாகும்.'
          : `IDC Robocon 2026 (#6, Competition / Practical Implementation) represented India internationally in Tokyo, Japan—built on Raspberry Pi 5 + Camera Module 3 with MobileNetV3 classification, RPR-220 line following, and PCA9685 servo ball handling.`,
      speechText:
        'At IDC Robocon 2026 in Tokyo, Sivakarthik built competition robotics hardware with Raspberry Pi 5, MobileNetV3 vision, RPR-220 line sensors, and PCA9685 servos.',
      mood: 'happy',
      topic: 'robocon',
      actions: [
        { label: 'Inspect Robocon 3D', labelTa: 'Robocon 3D பார்', type: 'modal', target: 'project:idc-robocon-2026' },
      ],
    }),
  },
  {
    topic: 'skills',
    weight: 1.1,
    phrases: ['tech stack', 'தொழில்நுட்ப', 'திறன்கள்'],
    keywords: ['stack', 'skills', 'pytorch', 'opencv', 'yolov8', 'ros2', 'carla', 'matlab', 'python', 'c++'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? `தொழில்நுட்பங்கள்: AI & Vision (${ABOUT_CONTENT.stackCategories[0].items.join(', ')}), Robotics & Simulation (${ABOUT_CONTENT.stackCategories[1].items.join(', ')}), Systems & Web (${ABOUT_CONTENT.stackCategories[2].items.join(', ')}).`
          : `Core stack: AI & Vision (${ABOUT_CONTENT.stackCategories[0].items.join(', ')}), Robotics & Simulation (${ABOUT_CONTENT.stackCategories[1].items.join(', ')}), and Systems & Web (${ABOUT_CONTENT.stackCategories[2].items.join(', ')}).`,
      speechText:
        'His stack combines PyTorch, YOLOv8, and OpenCV with ROS 2, CARLA, MATLAB Simulink, Gazebo, MuJoCo, Python, C++, and TypeScript.',
      mood: 'talk',
      topic: 'skills',
      actions: [
        { label: 'About & Stack', type: 'scroll', target: '[data-section="about"]' },
      ],
    }),
  },
  {
    topic: 'education',
    weight: 1.15,
    phrases: ['cgpa', 'amrita', 'university', 'படிப்பு'],
    keywords: ['education', 'amrita', 'cgpa', '9.20', 'btech', 'cse', 'study'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? 'அம்ரிதா விஸ்வ வித்யாபீடத்தில் B.Tech CSE (AI/ML Minor, 9.20 CGPA) பயில்கிறார்; 2028 ஜெர்மனி MS இலக்கு.'
          : `${PORTFOLIO_PROFILE.degree} at ${PORTFOLIO_PROFILE.university} (${PORTFOLIO_PROFILE.cgpa} CGPA), preparing for Winter/Summer 2028 MS Entry in Germany (TU9 & RWTH Aachen).`,
      speechText:
        'Sivakarthik has a 9.20 CGPA in B.Tech Computer Science with an AI and ML minor at Amrita Vishwa Vidyapeetham, targeting 2028 MS entry in Germany.',
      mood: 'talk',
      topic: 'education',
      actions: [
        { label: 'Preview Resume', type: 'modal', target: 'resume' },
      ],
    }),
  },
  {
    topic: 'contact',
    weight: 1.25,
    phrases: ['how to contact', 'send message', 'phone number', 'தொடர்பு'],
    keywords: ['hire', 'contact', 'email', 'linkedin', 'phone', 'mobile', 'whatsapp', 'message'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? 'Contact Popup மூலம் Email அல்லது Mobile Number வழியாக சிவகார்த்திக்கிற்கு நேரடியாகச் செய்தி அனுப்பலாம்!'
          : `You can message Sivakarthik directly via Email or Mobile Number using the Contact Popup, or reach him at ${PORTFOLIO_PROFILE.email}.`,
      speechText:
        'Open the Contact popup below to message Sivakarthik directly by email or mobile number.',
      mood: 'happy',
      topic: 'contact',
      actions: [
        { label: 'Open Contact Popup', labelTa: 'தொடர்பு படிவம்', type: 'modal', target: 'contact' },
        { label: 'Open LinkedIn', type: 'link', target: PORTFOLIO_PROFILE.linkedin },
      ],
    }),
  },
  {
    topic: 'github',
    weight: 1.2,
    phrases: ['github link', 'source code', 'portfolio_3d'],
    keywords: ['github', 'repo', 'repository', 'code'],
    build: () => ({
      reply: `Sivakarthik's GitHub profile is github.com/Sivakarthik-sk (Portfolio source: Portfolio_3D).`,
      speechText: 'Visit Sivakarthik’s GitHub profile using the link below.',
      mood: 'talk',
      topic: 'github',
      actions: [
        { label: 'Open GitHub Profile', type: 'link', target: PORTFOLIO_PROFILE.github },
        { label: 'Portfolio_3D Repo', type: 'link', target: PORTFOLIO_PROFILE.portfolioRepo },
      ],
    }),
  },
  {
    topic: 'projects',
    weight: 1.0,
    phrases: ['avaru projects enna', 'all 38 projects', 'core 6', 'திட்டங்கள்'],
    keywords: ['projects', 'proejcts', 'archive', '38', 'systems', 'work'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? 'மொத்தம் 38 திட்டங்கள் & ஆராய்ச்சிப் பதிவுகள் உள்ளன: 6 Core 2028 ஜெர்மனி MS திட்டங்கள் (DCCF, VRU, Trajectory, AGENTOS, CyberSwarm-MTD, IDC Robocon), 9 Tier-2 திட்டங்கள் மற்றும் 23 கருத்துக்கள் காப்பகம்.'
          : `The portfolio organizes 38 entries transparently: 6 Core 2028 Germany MS pillars (DCCF, VRU Rolling-Gap, Risk-Aware Trajectory, AGENTOS/MARA, CyberSwarm-MTD, IDC Robocon 2026), 9 Tier-2 active/academic projects (#7–#15), and 23 proposed concepts (#16–#38).`,
      speechText:
        'The portfolio covers 38 entries anchored by 6 core Germany 2028 research projects, 9 active or academic entries, and 23 clearly labeled proposed concepts.',
      mood: 'talk',
      topic: 'projects',
      actions: [
        { label: 'Core 6 Projects', type: 'scroll', target: '[data-section="projects"]' },
        { label: 'DCCF Animated Showcase', type: 'scroll', target: '[data-section="showcase"]' },
      ],
    }),
  },
  {
    topic: 'about',
    weight: 0.95,
    phrases: ['who is sivakarthik', 'tell me about sivakarthik', 'vanakkam', 'வணக்கம்'],
    keywords: ['who', 'sivakarthik', 'baskar', 'bio', 'hello', 'hi', 'hey', 'vanakkam', 'yaar'],
    build: (lang) => ({
      reply:
        lang === 'ta'
          ? 'வணக்கம்! சிவகார்த்திக் பாஸ்கர் 2028 ஜெர்மனி TU9 / RWTH Aachen எம்.எஸ். சேர்க்கையை இலக்காகக் கொண்ட AI, Autonomous Vehicles & Robotics ஆய்வாளர் (9.20 CGPA, IDC Robocon Tokyo).'
          : `${PORTFOLIO_PROFILE.name} is an AI, Autonomous Vehicles, Robotics & ITS researcher (${PORTFOLIO_PROFILE.cgpa} CGPA, IDC Robocon Tokyo) targeting Winter/Summer 2028 MS Entry in Germany (TU9 & RWTH Aachen).`,
      speechText:
        'Sivakarthik Baskar is an AI, Autonomous Vehicles, and Robotics researcher targeting 2028 MS entry in Germany across TU9 and RWTH Aachen.',
      mood: 'happy',
      topic: 'about',
      actions: [
        { label: 'Road to Germany 2028', type: 'scroll', target: '[data-section="about"]' },
        { label: 'Preview Resume', type: 'modal', target: 'resume' },
      ],
    }),
  },
];

function isFollowUpQuery(normalized: string): boolean {
  return [
    'tell me more',
    'more detail',
    'what stack',
    'what tech',
    'tech did he use',
    'how does it work',
    'மேலும்',
    'விவரம்',
  ].some((p) => normalized.includes(p));
}

export async function queryPortfolioBrain(
  query: string,
  history: ChatHistoryTurn[],
  language: LanguageCode,
): Promise<BotResponse> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 7000);
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message: query,
        language,
        history: history.slice(-8),
      }),
    });
    window.clearTimeout(timeoutId);

    if (res.ok) {
      const data = (await res.json()) as {
        fallback?: boolean;
        reply?: string;
        speechText?: string;
        mood?: 'talk' | 'happy' | 'focused';
        actions?: BotActionChip[];
      };
      if (!data.fallback && data.reply) {
        return {
          reply: data.reply,
          speechText: data.speechText ?? data.reply,
          mood: data.mood ?? 'talk',
          source: 'ai',
          actions: Array.isArray(data.actions) ? data.actions : [],
        };
      }
    }
  } catch {
    // Seamless fallback to local brain
  }

  const normalized = query.toLowerCase().trim();
  const effectiveLang: LanguageCode =
    /[\u0B80-\u0BFF]/.test(normalized) || normalized.includes('tamil')
      ? 'ta'
      : language;
  const rawTokens = normalized.split(/[^a-z0-9\u0B80-\u0BFF.+]+/).filter(Boolean);

  const expandedTokens = new Set<string>(rawTokens);
  for (const token of rawTokens) {
    const syns = SYNONYM_MAP[token];
    if (syns) for (const s of syns) expandedTokens.add(s);
  }
  const tokens = Array.from(expandedTokens);

  const followUp = isFollowUpQuery(normalized);
  let bestRule: TopicRule | null = null;
  let bestScore = 0;

  for (const rule of TOPIC_RULES) {
    let score = 0;
    for (const phrase of rule.phrases) {
      if (normalized.includes(phrase)) score += 3.5 * rule.weight;
    }
    for (const kw of rule.keywords) {
      if (normalized.includes(kw) || expandedTokens.has(kw)) {
        score += 1.7 * rule.weight;
        continue;
      }
      for (const token of tokens) {
        if (token.length >= 4 && kw.length >= 4 && diceSimilarity(token, kw) >= 0.72) {
          score += 1.15 * rule.weight;
          break;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if ((bestScore < 1.2 || followUp) && lastTopic) {
    const prev = TOPIC_RULES.find((r) => r.topic === lastTopic);
    if (prev && (bestScore < 2.2 || followUp)) {
      const built = prev.build(effectiveLang, true);
      lastTopic = prev.topic;
      return { ...built, source: 'local' };
    }
  }

  if (bestRule && bestScore >= 0.9) {
    const built = bestRule.build(effectiveLang, false);
    lastTopic = bestRule.topic;
    return { ...built, source: 'local' };
  }

  const fallbackReply =
    effectiveLang === 'ta'
      ? '2028 ஜெர்மனி TU9 / RWTH Aachen இலக்கு, 6 Core திட்டங்கள் (DCCF, VRU, AGENTOS, CyberSwarm-MTD, IDC Robocon), 38 திட்டக் காப்பகம் அல்லது Contact Popup பற்றி கேளுங்கள்!'
      : `Ask me about Sivakarthik's 2028 Germany MS goals (TU9 & RWTH Aachen), the 6 Core projects (DCCF, VRU, AGENTOS/MARA, CyberSwarm-MTD, IDC Robocon), all 38 entries, or open the Contact popup!`;

  return {
    reply: fallbackReply,
    speechText: fallbackReply,
    mood: 'talk',
    source: 'local',
    actions: [
      { label: 'Core 6 Projects', type: 'scroll', target: '[data-section="projects"]' },
      { label: 'DCCF Animated Showcase', type: 'scroll', target: '[data-section="showcase"]' },
      { label: 'Open Contact Popup', type: 'modal', target: 'contact' },
    ],
  };
}

export {
  ALL_PROJECTS,
  AWARDS_AND_HONORS,
  RESEARCH_MILESTONES,
  ROAD_TO_GERMANY_2028,
};

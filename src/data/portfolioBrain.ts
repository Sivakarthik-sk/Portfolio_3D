import {
  ABOUT_CONTENT,
  AWARDS_AND_HONORS,
  FLAGSHIP_SHOWCASE,
  PORTFOLIO_PROFILE,
  RESEARCH_MILESTONES,
  SELECTED_PROJECTS,
} from './portfolio';
import type { LanguageCode } from '../store/useSceneStore';

export type BrainTopic =
  | 'dccf'
  | 'siva'
  | 'sentinel'
  | 'vru'
  | 'robocon'
  | 'deepfake'
  | 'cyberswarm'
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

// Multi-turn topic memory for follow-ups ("tell me more", "what stack?", "மேலும் சொல்லு")
let lastTopic: BrainTopic | null = null;

export function resetBrainMemory() {
  lastTopic = null;
}

const SYNONYM_MAP: Record<string, string[]> = {
  ev: ['dccf', 'carla', 'pantograph', 'charging', 'rail', 'v2i', 'mpc'],
  car: ['dccf', 'carla', 'ev', 'vehicle'],
  charging: ['dccf', 'pantograph', 'ev', 'carla', 'rail'],
  robot: ['robocon', 'tokyo', 'ros2', 'robotics'],
  japan: ['robocon', 'tokyo', 'idc'],
  tokyo: ['robocon', 'idc', 'japan'],
  cyber: ['sentinel', 'cyberswarm', 'security', 'threat', 'mtd'],
  security: ['sentinel', 'cyberswarm', 'cyber', 'threat'],
  marks: ['education', 'cgpa', '9.20', 'amrita'],
  gpa: ['education', 'cgpa', '9.20', 'amrita'],
  college: ['education', 'amrita', 'btech', 'study'],
  hire: ['contact', 'internship', '2027', 'recruit', 'email', 'phone'],
  job: ['contact', 'internship', '2027', 'hire'],
  intern: ['contact', 'internship', '2027', 'research'],
  phone: ['contact', 'mobile', 'call', 'whatsapp'],
  call: ['contact', 'mobile', 'phone', 'whatsapp'],
  mail: ['contact', 'email'],
  yaar: ['about', 'who', 'sivakarthik'],
  padippu: ['education', 'cgpa', 'amrita'],
  thittam: ['projects', 'dccf', 'siva'],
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

/** Dice coefficient similarity [0..1] for typo-resilient fuzzy matching */
function diceSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const bgA = bigrams(a);
  const bgB = bigrams(b);
  const counts = new Map<string, number>();
  for (const g of bgA) {
    counts.set(g, (counts.get(g) ?? 0) + 1);
  }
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
    topic: 'dccf',
    weight: 1.25,
    phrases: [
      'tell me about dccf',
      'about dccf',
      'dynamic conductive charging',
      'carla digital twin',
      'side extending pantograph',
      'segmented rail',
      'ev charging',
      'flagship research',
      'மின்சார கார்',
      'சார்ஜிங்',
    ],
    keywords: [
      'dccf',
      'carla',
      'pantograph',
      'slsqp',
      'mpc',
      'v2i',
      '97.64',
      'charging',
      'ev',
      'thermal',
      'rail',
    ],
    build: (lang, isFollowUp) => {
      if (lang === 'ta') {
        const reply = isFollowUp
          ? 'DCCF திட்டத்தில் Python, CARLA சிமுலேட்டர், SciPy SLSQP மற்றும் ROS 2 பயன்படுத்தப்பட்டுள்ளது. 12 மீட்டர் V2I சாலை ரெயில்கள் மூலம் பாதுகாப்பாக மின்சாரம் கடத்தப்பட்டு, 1 Hz MPC கட்டுப்பாட்டால் வெப்பநிலை சீராகப் பராமரிக்கப்படுகிறது.'
          : 'சிவகார்த்திக்கின் முதன்மை ஆராய்ச்சியான Dynamic Conductive Charging Framework (DCCF), CARLA டிஜிட்டல் ட்வின் மூலம் ஓடும் மின்சார வாகனங்களுக்கு பக்கவாட்டு பாண்டோகிராஃப் வழியாக சார்ஜ் செய்கிறது. 500 சோதனைகளில் 97.64% தொடர்புத் திறனும், 1 Hz SLSQP வெப்பக் கட்டுப்பாடும் இதில் நிரூபிக்கப்பட்டுள்ளது.';
        return {
          reply,
          speechText: reply,
          mood: 'focused',
          topic: 'dccf',
          actions: [
            { label: 'Jump to DCCF Showcase', labelTa: 'DCCF காட்சிக்குச் செல்', type: 'scroll', target: '[data-section="showcase"]' },
            { label: 'Inspect DCCF Case Study', labelTa: 'DCCF விவரம் பார்', type: 'modal', target: 'project:dccf-carla' },
          ],
        };
      }
      const reply = isFollowUp
        ? `Under the hood, DCCF is built in Python with the CARLA Simulator, SciPy SLSQP, V2I telemetry state machines, and ROS 2. Discrete 12 m road segments energize strictly beneath authenticated vehicle footprints while 1 Hz MPC regulates contact coil thermal limits.`
        : `${FLAGSHIP_SHOWCASE.title} (DCCF) is Sivakarthik's flagship CARLA Digital Twin architecture. It models a side-extending pantograph and segmented V2I road rail, achieving a 97.64% contact ratio across N=500 Monte Carlo runs with 1 Hz SLSQP thermal MPC.`;
      return {
        reply,
        speechText: isFollowUp
          ? 'DCCF is built with Python, CARLA, SciPy SLSQP, V2I telemetry, and ROS 2, energizing 12 meter road segments safely under thermal MPC control.'
          : 'DCCF is Sivakarthik’s flagship CARLA digital twin for dynamic conductive EV charging, achieving a 97.64 percent contact ratio across 500 runs with 1 hertz SLSQP thermal control.',
        mood: 'focused',
        topic: 'dccf',
        actions: [
          { label: 'Jump to DCCF Showcase', type: 'scroll', target: '[data-section="showcase"]' },
          { label: 'Inspect DCCF Case Study', type: 'modal', target: 'project:dccf-carla' },
        ],
      };
    },
  },
  {
    topic: 'sentinel',
    weight: 1.3,
    phrases: ['sentinel x', 'sentinel-x', 'cyber threat', 'threat investigation'],
    keywords: ['sentinel', 'cyber', 'threat', 'soc', 'mitre', 'provenance', 'attack'],
    build: (lang, isFollowUp) => {
      if (lang === 'ta') {
        const reply = isFollowUp
          ? 'SENTINEL-X அமைப்பில் Python, PyTorch, NetworkX மற்றும் FastAPI பயன்படுத்தப்பட்டுள்ளது. இது ஹோஸ்ட் நிகழ்வுகளைப் பகுப்பாய்வு செய்து தாக்குதல் பாதைகளைத் துல்லியமாகக் கண்டறிகிறது.'
          : 'SENTINEL-X என்பது பல-ஏஜென்ட் தன்னாட்சி சைபர் அச்சுறுத்தல் ஆய்வு அமைப்பு. இது இயந்திரக் கற்றல் கண்டறிதல், கிராஃப் தாக்குதல் பாதை மறுகட்டமைப்பு மற்றும் நம்பிக்கை-அடிப்படையிலான அபாய மதிப்பீட்டை ஒன்றிணைக்கிறது.';
        return {
          reply,
          speechText: reply,
          mood: 'focused',
          topic: 'sentinel',
          actions: [
            { label: 'Inspect SENTINEL-X', labelTa: 'SENTINEL-X விவரம்', type: 'modal', target: 'project:sentinel-x' },
          ],
        };
      }
      const reply = isFollowUp
        ? `SENTINEL-X runs on Python, PyTorch, NetworkX, Multi-Agent LLM pipelines, and FastAPI. Specialized triage agents correlate host process trees and network flows into MITRE ATT&CK causal chains with calibrated remediation playbooks.`
        : `SENTINEL-X is a multi-agent autonomous cyber threat investigation framework. It combines ML anomaly detection, temporal provenance graph attack-path reconstruction, and confidence-aware risk scoring.`;
      return {
        reply,
        speechText: reply,
        mood: 'focused',
        topic: 'sentinel',
        actions: [
          { label: 'Inspect SENTINEL-X Case Study', type: 'modal', target: 'project:sentinel-x' },
          { label: 'View Projects Grid', type: 'scroll', target: '[data-section="projects"]' },
        ],
      };
    },
  },
  {
    topic: 'siva',
    weight: 1.25,
    phrases: ['siva assistant', 'self improving virtual assistant', 'virtual assistant'],
    keywords: ['siva', 'playwright', 'n8n', 'deepseek', 'qwen', 'orchestrator', 'agent'],
    build: (lang, isFollowUp) => {
      if (lang === 'ta') {
        const reply = isFollowUp
          ? 'SIVA முழுமையாக லோக்கலில் இயங்கக் கூடியது. Playwright மற்றும் n8n கருவிகளுடன் DeepSeek மற்றும் Qwen மாடல்களை இணைத்து, தவறுகளிலிருந்து தானாகவே கற்றுக்கொள்ளும் திறன் கொண்டது.'
          : 'SIVA என்பது சுயமாக மேம்படும் லோக்கல் மல்டி-ஏஜென்ட் ஏஐ உதவியாளர். இது Playwright, n8n, DeepSeek மற்றும் Qwen ஆகியவற்றை இணைத்து சிக்கலான பணிகளைத் தானியங்குபடுத்துகிறது.';
        return {
          reply,
          speechText: reply,
          mood: 'talk',
          topic: 'siva',
          actions: [
            { label: 'Open SIVA Case Study', labelTa: 'SIVA விவரம்', type: 'modal', target: 'project:siva-assistant' },
          ],
        };
      }
      const reply = isFollowUp
        ? `SIVA uses a planner-executor-critic loop powered by Python, TypeScript, Playwright browser workers, n8n webhooks, DeepSeek, and Qwen, logging failed traces to synthesize reusable workflow patches.`
        : `SIVA (Self-Improving Virtual Assistant) is a 100% local multi-agent autonomous AI orchestration engine uniting Playwright, n8n, DeepSeek, and Qwen to plan, execute, and refine multi-step tasks.`;
      return {
        reply,
        speechText: reply,
        mood: 'talk',
        topic: 'siva',
        actions: [
          { label: 'Open SIVA Case Study', type: 'modal', target: 'project:siva-assistant' },
          { label: 'View Projects Grid', type: 'scroll', target: '[data-section="projects"]' },
        ],
      };
    },
  },
  {
    topic: 'vru',
    weight: 1.25,
    phrases: ['vru crossing', 'pedestrian crossing', 'indian traffic'],
    keywords: ['vru', 'pedestrian', 'crossing', 'bayesian', 'spatiotemporal', 'traffic'],
    build: (lang, isFollowUp) => {
      if (lang === 'ta') {
        const reply = isFollowUp
          ? 'இதில் PyTorch, OpenCV, YOLOv8 மற்றும் Graph Neural Networks பயன்படுத்தப்பட்டுள்ளன. சாலையில் பாதசாரிகளின் இயக்க நிச்சயமற்ற தன்மையை இது துல்லியமாகக் கணக்கிடுகிறது.'
          : 'VRU Crossing Behaviour Prediction என்பது இந்தியாவின் நெரிசலான சாலைகளில் பாதசாரிகளின் நகர்வுகளை முன்னறியும் Bayesian Spatiotemporal Graph Neural Network மாதிரியாகும்.';
        return {
          reply,
          speechText: reply,
          mood: 'focused',
          topic: 'vru',
          actions: [
            { label: 'Inspect VRU Case Study', labelTa: 'VRU விவரம்', type: 'modal', target: 'project:vru-crossing' },
          ],
        };
      }
      const reply = isFollowUp
        ? `Built with PyTorch, OpenCV, YOLOv8, and Graph Neural Networks, it builds ego-centric vehicle-pedestrian interaction graphs and propagates epistemic uncertainty into multi-horizon crossing envelopes.`
        : `VRU Crossing Behaviour Prediction is a Bayesian spatiotemporal graph architecture designed to forecast socially influenced pedestrian intent in heterogeneous Indian traffic.`;
      return {
        reply,
        speechText: reply,
        mood: 'focused',
        topic: 'vru',
        actions: [
          { label: 'Inspect VRU Case Study', type: 'modal', target: 'project:vru-crossing' },
          { label: 'View Projects Grid', type: 'scroll', target: '[data-section="projects"]' },
        ],
      };
    },
  },
  {
    topic: 'robocon',
    weight: 1.25,
    phrases: [
      'idc robocon',
      'institute of science tokyo',
      'robotics competition',
      'டோக்கியோ',
      'ரோபோகான்',
    ],
    keywords: ['robocon', 'idc', 'tokyo', 'japan', 'robotics', 'competition'],
    build: (lang, isFollowUp) => {
      if (lang === 'ta') {
        const reply = isFollowUp
          ? 'டோக்கியோவில் நடைபெறும் சர்வதேச ரோபோடிக்ஸ் வடிவமைப்புப் போட்டியில், விரைவான இயந்திர வடிவமைப்பு மற்றும் தன்னாட்சி கட்டுப்பாட்டு உத்திகளில் சிவகார்த்திக் பங்கேற்கிறார்.'
          : 'சிவகார்த்திக் ஜப்பானின் டோக்கியோவில் உள்ள Institute of Science Tokyo-வில் நடைபெறும் சர்வதேச IDC Robocon 2026 போட்டியாளராகத் தேர்ந்தெடுக்கப்பட்டுள்ளார்.';
        return {
          reply,
          speechText: reply,
          mood: 'happy',
          topic: 'robocon',
          actions: [
            { label: 'View Research & Awards', labelTa: 'ஆராய்ச்சி & விருதுகள்', type: 'scroll', target: '[data-section="research"]' },
          ],
        };
      }
      const reply = isFollowUp
        ? `At IDC Robocon 2026 in Tokyo, teams collaborate across international engineering cohorts on rapid mechanical prototyping, embedded actuation, and autonomous competition strategy.`
        : `Sivakarthik is an international robotics competitor at IDC Robocon 2026 hosted at the Institute of Science Tokyo, Japan—representing international design and autonomous robotics engineering.`;
      return {
        reply,
        speechText: reply,
        mood: 'happy',
        topic: 'robocon',
        actions: [
          { label: 'View Research & Awards', type: 'scroll', target: '[data-section="research"]' },
          { label: 'Preview Resume', type: 'modal', target: 'resume' },
        ],
      };
    },
  },
  {
    topic: 'deepfake',
    weight: 1.2,
    phrases: ['deepfake detection', 'physics informed', 'iitcee 2027', 'ieee paper'],
    keywords: ['deepfake', 'physics', 'iitcee', 'ieee', 'multimodal', 'optical'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'Physics-Informed Deepfake Detection (IITCEE 2027 / IEEE இலக்கு) என்பது வீடியோக்களில் உள்ள போலி மாற்றங்களை ஒளியியல்-ஓட்ட இயற்பியல் விதிகளுடன் கண்டறியும் மல்டி-மோடல் ஆராய்ச்சியாகும்.'
          : `Physics-Informed Deepfake Detection (targeted for IITCEE 2027 / IEEE) is Sivakarthik's deterministic multi-modal video detection architecture combining optical-flow physical consistency constraints with spatiotemporal artifact descriptors.`;
      return {
        reply,
        speechText: reply,
        mood: 'focused',
        topic: 'deepfake',
        actions: [
          { label: 'View Research Timeline', labelTa: 'ஆராய்ச்சி காலவரிசை', type: 'scroll', target: '[data-section="research"]' },
        ],
      };
    },
  },
  {
    topic: 'cyberswarm',
    weight: 1.2,
    phrases: ['cyberswarm', 'moving target defense', 'q1 journal'],
    keywords: ['cyberswarm', 'mtd', 'swarm', 'q1', 'journal', 'edge'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'CyberSwarm-MTD என்பது பரவலாக்கப்பட்ட எட்ஜ் கம்ப்யூட்டிங் அமைப்புகளைப் பாதுகாக்க ஸ்வார்ம் நுண்ணறிவைப் பயன்படுத்தும் Q1 ஆராய்ச்சி இதழ் கட்டுரையாகும்.'
          : `CyberSwarm-MTD is Sivakarthik's Q1 peer-reviewed journal manuscript proposing swarm-intelligence adaptive Moving Target Defense to dynamically mutate attack surfaces across decentralized edge compute clusters.`;
      return {
        reply,
        speechText: reply,
        mood: 'focused',
        topic: 'cyberswarm',
        actions: [
          { label: 'View Research Timeline', labelTa: 'ஆராய்ச்சி காலவரிசை', type: 'scroll', target: '[data-section="research"]' },
        ],
      };
    },
  },
  {
    topic: 'awards',
    weight: 1.15,
    phrases: [
      'smart mobility',
      'virtual vahana',
      'zerocollision',
      'solvathon',
      'inno spark',
      'techfest',
      'ev oracle',
      'awards',
      'விருதுகள்',
    ],
    keywords: ['winner', 'hackathon', 'prize', 'awards', 'honors', 'solvathon', 'acm', 'iit', 'oracle'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'சிவகார்த்திக் National Level Hackathon வெற்றியாளர், Smart Mobility Summit (Virtual Vahana) 3rd Prize (Team ZeroCollision), Solvathon Champion, Amrita Inno Spark 2K26 மற்றும் Techfest IIT Bombay (EV-ORACLE DYNAMIC) இறுதிப் போட்டியாளர் ஆவார்.'
          : `Sivakarthik is a National Level Hackathon Winner & 3rd Prize laureate at Smart Mobility Summit / Virtual Vahana (Team ZeroCollision), Elite Innovator Solvathon Champion, Amrita Inno Spark 2K26 honoree, Techfest IIT Bombay finalist (EV-ORACLE DYNAMIC), and an ACM Member.`;
      return {
        reply,
        speechText: reply,
        mood: 'happy',
        topic: 'awards',
        actions: [
          { label: 'View Awards Bento', labelTa: 'விருதுகள் பார்', type: 'scroll', target: '[data-section="research"]' },
          { label: 'Preview Resume', labelTa: 'ரெஸ்யூம் பார்', type: 'modal', target: 'resume' },
        ],
      };
    },
  },
  {
    topic: 'skills',
    weight: 1.1,
    phrases: ['tech stack', 'programming languages', 'தொழில்நுட்பம்', 'திறன்கள்'],
    keywords: [
      'stack',
      'skills',
      'tech',
      'pytorch',
      'opencv',
      'yolov8',
      'mediapipe',
      'ros',
      'ros2',
      'gazebo',
      'mujoco',
      'fusion',
      'python',
      'c++',
      'typescript',
      'react',
      'electron',
    ],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? `சிவகார்த்திக்கின் முக்கிய தொழில்நுட்பங்கள்: AI & Vision (${ABOUT_CONTENT.stackCategories[0].items.join(', ')}), Robotics & Simulation (${ABOUT_CONTENT.stackCategories[1].items.join(', ')}), மற்றும் Systems & Web (${ABOUT_CONTENT.stackCategories[2].items.join(', ')}).`
          : `Sivakarthik's core stack spans AI & Vision (${ABOUT_CONTENT.stackCategories[0].items.join(', ')}), Robotics & Simulation (${ABOUT_CONTENT.stackCategories[1].items.join(', ')}), and Systems & Web (${ABOUT_CONTENT.stackCategories[2].items.join(', ')}).`;
      return {
        reply,
        speechText:
          lang === 'ta'
            ? 'இவருடைய தொழில்நுட்பத் திறன்களில் PyTorch, OpenCV, YOLOv8, ROS 2 Jazzy, CARLA, Gazebo, MuJoCo, Python, C++ மற்றும் TypeScript ஆகியவை அடங்கும்.'
            : 'His core stack combines PyTorch, YOLOv8, and OpenCV for vision; ROS 2 Jazzy, CARLA, Gazebo, and MuJoCo for robotics; plus Python, C++, TypeScript, and React.',
        mood: 'talk',
        topic: 'skills',
        actions: [
          { label: 'Explore Capabilities', labelTa: 'திறன்கள் பார்', type: 'scroll', target: '[data-section="about"]' },
        ],
      };
    },
  },
  {
    topic: 'education',
    weight: 1.15,
    phrases: ['cgpa', 'university', 'amrita', 'college', 'degree', 'படிப்பு', 'padippu'],
    keywords: ['education', 'amrita', 'cgpa', '9.20', 'btech', 'cse', 'minor', 'study', 'grades'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'சிவகார்த்திக் அம்ரிதா விஸ்வ வித்யாபீடத்தில் B.Tech Computer Science & Engineering (AI/ML Minor) பயில்கிறார். தற்போதைய CGPA 9.20 / 10.0.'
          : `Sivakarthik is pursuing a ${PORTFOLIO_PROFILE.degree} at ${PORTFOLIO_PROFILE.university} with a ${PORTFOLIO_PROFILE.cgpa} CGPA, alongside applied research at Amrita Smart Labs / Live-in-Labs.`;
      return {
        reply,
        speechText: reply,
        mood: 'talk',
        topic: 'education',
        actions: [
          { label: 'Preview Resume', labelTa: 'ரெஸ்யூம் பார்', type: 'modal', target: 'resume' },
          { label: 'About Section', labelTa: 'சுயவிவரம்', type: 'scroll', target: '[data-section="about"]' },
        ],
      };
    },
  },
  {
    topic: 'contact',
    weight: 1.25,
    phrases: [
      'summer 2027',
      'how to contact',
      'get in touch',
      'send message',
      'phone number',
      'தொடர்பு',
      'thodarbu',
    ],
    keywords: [
      'hire',
      'contact',
      'email',
      'linkedin',
      'phone',
      'mobile',
      'call',
      'whatsapp',
      'internship',
      'available',
      '2027',
      'recruit',
      'message',
      'collaborate',
    ],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'சிவகார்த்திக் 2027 கோடைகால AI, Robotics மற்றும் Autonomous Systems ஆராய்ச்சிப் பணிகளுக்குத் தயாராக உள்ளார். கீழே உள்ள Contact Popup மூலம் மின்னஞ்சல் அல்லது மொபைல் எண் வழியாகத் தொடர்பு கொள்ளலாம்!'
          : `Sivakarthik is open to Summer 2027 AI, Robotics, and Autonomous Systems research internships and engineering roles. You can message him right now via Email or Mobile Number using the Contact popup, or connect on LinkedIn.`;
      return {
        reply,
        speechText:
          lang === 'ta'
            ? 'சிவகார்த்திக் 2027 கோடைகால ஆராய்ச்சிப் பணிகளுக்குத் தயாராக உள்ளார். Contact Popup மூலம் மின்னஞ்சல் அல்லது மொபைல் எண்ணில் நேரடியாகத் தொடர்பு கொள்ளலாம்.'
            : 'Sivakarthik is available for Summer 2027 AI and Robotics research roles. You can send him a direct message by email or mobile number using the Contact popup.',
        mood: 'happy',
        topic: 'contact',
        actions: [
          { label: 'Open Contact Popup', labelTa: 'தொடர்பு படிவம் திற', type: 'modal', target: 'contact' },
          { label: 'Open LinkedIn', labelTa: 'LinkedIn பார்', type: 'link', target: PORTFOLIO_PROFILE.linkedin },
          { label: 'Preview Resume', labelTa: 'ரெஸ்யூம் பார்', type: 'modal', target: 'resume' },
        ],
      };
    },
  },
  {
    topic: 'github',
    weight: 1.2,
    phrases: ['github link', 'source code', 'repositories', 'portfolio repo'],
    keywords: ['github', 'repo', 'repository', 'code', 'git', 'open-source'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'சிவகார்த்திக்கின் GitHub பக்கம் github.com/Sivakarthik-sk ஆகும். இந்த 3D போர்ட்ஃபோலியோவின் குறியீடும் Portfolio_3D களஞ்சியத்தில் உள்ளது.'
          : `Sivakarthik's GitHub profile is github.com/Sivakarthik-sk, hosting his robotics simulators, AI orchestration engines, and this 3D portfolio repository (Portfolio_3D).`;
      return {
        reply,
        speechText:
          lang === 'ta'
            ? 'சிவகார்த்திக்கின் GitHub சுயவிவரத்தைப் பார்க்க கீழே உள்ள பட்டனை கிளிக் செய்யுங்கள்.'
            : 'You can explore Sivakarthik’s simulators and repositories on his GitHub profile using the link below.',
        mood: 'talk',
        topic: 'github',
        actions: [
          { label: 'Open GitHub Profile', labelTa: 'GitHub திற', type: 'link', target: PORTFOLIO_PROFILE.github },
          { label: 'Portfolio_3D Repo', labelTa: 'Portfolio_3D குறியீடு', type: 'link', target: PORTFOLIO_PROFILE.portfolioRepo },
        ],
      };
    },
  },
  {
    topic: 'resume',
    weight: 1.15,
    phrases: ['download resume', 'preview resume', 'curriculum vitae'],
    keywords: ['resume', 'cv', 'pdf'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'சிவகார்த்திக்கின் கல்வி, ஆராய்ச்சி, திட்டங்கள் மற்றும் விருதுகளைக் கொண்ட ரெஸ்யூமை இங்கே உடனடியாகப் பார்க்கலாம் அல்லது பதிவிறக்கலாம்.'
          : `You can open Sivakarthik's interactive Resume viewer right here to inspect his education (9.20 CGPA), research publications, engineering projects, and awards, or download the PDF.`;
      return {
        reply,
        speechText: reply,
        mood: 'talk',
        topic: 'resume',
        actions: [
          { label: 'Preview Resume', labelTa: 'ரெஸ்யூம் திற', type: 'modal', target: 'resume' },
        ],
      };
    },
  },
  {
    topic: 'projects',
    weight: 1.0,
    phrases: ['avaru projects enna', 'all projects', 'what has he built', 'திட்டங்கள்'],
    keywords: ['projects', 'proejcts', 'built', 'systems', 'work', 'portfolio', 'thittangal'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'முக்கியத் திட்டங்கள்: (1) DCCF — CARLA மின்சார வாகன சார்ஜிங் டிஜிட்டல் ட்வின்; (2) SIVA — சுய-மேம்பாட்டு லோக்கல் AI உதவியாளர்; (3) SENTINEL-X — தன்னாட்சி சைபர் பாதுகாப்பு அமைப்பு; (4) VRU Crossing Prediction — இந்திய சாலை பாதசாரி கணிப்பு மாதிரி.'
          : `Key systems include: (1) DCCF — CARLA Digital Twin for dynamic EV charging; (2) SIVA — local multi-agent AI orchestrator; (3) SENTINEL-X — autonomous cyber threat graph engine; and (4) VRU Crossing Prediction — Bayesian spatiotemporal graph network for mixed Indian traffic.`;
      return {
        reply,
        speechText:
          lang === 'ta'
            ? 'சிவகார்த்திக்கின் முக்கியத் திட்டங்களில் DCCF மின்சார வாகன சார்ஜிங், SIVA AI உதவியாளர், SENTINEL-X சைபர் பாதுகாப்பு மற்றும் VRU பாதசாரி கணிப்பு ஆகியவை அடங்கும்.'
            : 'His featured systems include the DCCF digital twin, SIVA local multi-agent orchestrator, SENTINEL-X cyber defense engine, and Bayesian VRU crossing prediction.',
        mood: 'talk',
        topic: 'projects',
        actions: [
          { label: 'View Projects Grid', labelTa: 'திட்டங்கள் பார்', type: 'scroll', target: '[data-section="projects"]' },
          { label: 'Inspect DCCF Case Study', labelTa: 'DCCF விவரம்', type: 'modal', target: 'project:dccf-carla' },
        ],
      };
    },
  },
  {
    topic: 'about',
    weight: 0.95,
    phrases: ['who is sivakarthik', 'tell me about sivakarthik', 'tell me about him', 'about sivakarthik', 'vanakkam', 'வணக்கம்', 'சிவகார்த்திக் யார்'],
    keywords: ['who', 'sivakarthik', 'baskar', 'bio', 'hello', 'hi', 'hey', 'vanakkam', 'yaar', 'nandri', 'super'],
    build: (lang) => {
      const reply =
        lang === 'ta'
          ? 'வணக்கம்! சிவகார்த்திக் பாஸ்கர் அம்ரிதா விஸ்வ வித்யாபீடத்தில் B.Tech CSE (AI/ML Minor, 9.20 CGPA) பயிலும் AI, Robotics & Autonomous Systems பொறியாளர். CARLA டிஜிட்டல் ட்வின், ROS 2 ரோபோடிக்ஸ் மற்றும் மல்டி-ஏஜென்ட் AI துறைகளில் ஆராய்ச்சி செய்கிறார்.'
          : `${PORTFOLIO_PROFILE.name} is an AI, Robotics & Autonomous Systems Engineer pursuing a ${PORTFOLIO_PROFILE.degree} at ${PORTFOLIO_PROFILE.university} (${PORTFOLIO_PROFILE.cgpa} CGPA), focused on CARLA digital twins, multi-agent AI, and physical robotics.`;
      return {
        reply,
        speechText:
          lang === 'ta'
            ? 'வணக்கம்! சிவகார்த்திக் பாஸ்கர் AI, ரோபோடிக்ஸ் மற்றும் ஆட்டோனாமஸ் வாகனப் பொறியாளர். 9.20 CGPA உடன் அம்ரிதா பல்கலைக்கழகத்தில் பயில்கிறார்.'
            : 'Sivakarthik Baskar is an AI, Robotics, and Autonomous Systems engineer with a 9.20 CGPA at Amrita Vishwa Vidyapeetham, specializing in CARLA digital twins, multi-agent AI, and physical robotics.',
        mood: 'happy',
        topic: 'about',
        actions: [
          { label: 'Explore About & Stack', labelTa: 'சுயவிவரம் பார்', type: 'scroll', target: '[data-section="about"]' },
          { label: 'Preview Resume', labelTa: 'ரெஸ்யூம் பார்', type: 'modal', target: 'resume' },
        ],
      };
    },
  },
];

function isFollowUpQuery(normalized: string): boolean {
  const followUpTriggers = [
    'tell me more',
    'more detail',
    'more details',
    'elaborate',
    'what stack',
    'which stack',
    'what tech',
    'tech did he use',
    'how does it work',
    'any link',
    'results',
    'metrics',
    'மேலும்',
    'விவரம்',
    'அது என்ன',
  ];
  return followUpTriggers.some((phrase) => normalized.includes(phrase));
}

function detectLanguageHint(normalized: string, activeLang: LanguageCode): LanguageCode {
  if (/[\u0B80-\u0BFF]/.test(normalized) || normalized.includes('tamil') || normalized.includes('tamli')) {
    return 'ta';
  }
  return activeLang;
}

export async function queryPortfolioBrain(
  query: string,
  history: ChatHistoryTurn[],
  language: LanguageCode,
): Promise<BotResponse> {
  // 1. Try secure Vercel Serverless LLM Endpoint (/api/chat) first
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
    // Seamless fallback to local semantic brain when offline / Vite dev / unconfigured
  }

  // 2. Upgraded Client-Side Semantic Local Brain
  const normalized = query.toLowerCase().trim();
  const effectiveLang = detectLanguageHint(normalized, language);
  const rawTokens = normalized.split(/[^a-z0-9\u0B80-\u0BFF.+]+/).filter(Boolean);

  // Expand synonyms
  const expandedTokens = new Set<string>(rawTokens);
  for (const token of rawTokens) {
    const syns = SYNONYM_MAP[token];
    if (syns) {
      for (const s of syns) expandedTokens.add(s);
    }
  }
  const tokens = Array.from(expandedTokens);

  // Handle explicit gratitude / sign-off gracefully
  if (
    ['thanks', 'thank you', 'nandri', 'நன்றி', 'bye', 'cool', 'awesome', 'super', 'சூப்பர்'].some(
      (g) => normalized === g || normalized.startsWith(`${g} `),
    )
  ) {
    const reply =
      effectiveLang === 'ta'
        ? 'மகிழ்ச்சி! வேறு ஏதேனும் சந்தேகம் இருந்தால் கேளுங்கள், அல்லது Contact Popup மூலம் சிவகார்த்திக்கைத் தொடர்பு கொள்ளுங்கள்.'
        : `You're welcome! Ask anything else about Sivakarthik's projects or click Open Contact Popup to reach him directly.`;
    return {
      reply,
      speechText: reply,
      mood: 'happy',
      source: 'local',
      actions: [
        { label: 'Open Contact Popup', labelTa: 'தொடர்பு படிவம்', type: 'modal', target: 'contact' },
      ],
    };
  }

  const followUp = isFollowUpQuery(normalized);

  let bestRule: TopicRule | null = null;
  let bestScore = 0;

  for (const rule of TOPIC_RULES) {
    let score = 0;
    for (const phrase of rule.phrases) {
      if (normalized.includes(phrase)) {
        score += 3.5 * rule.weight;
      }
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

  // Resolve follow-ups against lastTopic when no stronger new topic overrides
  if ((bestScore < 1.2 || followUp) && lastTopic) {
    const prevRule = TOPIC_RULES.find((r) => r.topic === lastTopic);
    if (prevRule && (bestScore < 2.2 || followUp)) {
      const built = prevRule.build(effectiveLang, true);
      lastTopic = prevRule.topic;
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
      ? 'சிவகார்த்திக்கின் DCCF மின்சார வாகன ஆராய்ச்சி, IDC Robocon 2026 டோக்கியோ, SIVA & SENTINEL-X திட்டங்கள், தொழில்நுட்பத் திறன்கள் அல்லது 2027 கோடைகால பணி வாய்ப்புகள் பற்றி கேளுங்கள்!'
      : `I can walk you through Sivakarthik's CARLA EV charging framework (DCCF), IDC Robocon 2026 in Tokyo, SIVA & SENTINEL-X, his tech stack, or Summer 2027 hiring availability. Try a prompt below!`;

  return {
    reply: fallbackReply,
    speechText: fallbackReply,
    mood: 'talk',
    source: 'local',
    actions: [
      { label: 'Preview Resume', labelTa: 'ரெஸ்யூம் பார்', type: 'modal', target: 'resume' },
      { label: 'Open Contact Popup', labelTa: 'தொடர்பு படிவம்', type: 'modal', target: 'contact' },
    ],
  };
}

export { RESEARCH_MILESTONES, SELECTED_PROJECTS, AWARDS_AND_HONORS };

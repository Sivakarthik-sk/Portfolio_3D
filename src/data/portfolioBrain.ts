import {
  ABOUT_CONTENT,
  AWARDS_AND_HONORS,
  FLAGSHIP_SHOWCASE,
  PORTFOLIO_PROFILE,
  RESEARCH_MILESTONES,
  SELECTED_PROJECTS,
} from './portfolio';

export interface BotActionChip {
  label: string;
  type: 'scroll' | 'resume' | 'copyEmail' | 'project';
  target?: string;
}

export interface BotReply {
  text: string;
  spokenSummary: string;
  actions?: BotActionChip[];
}

interface IntentRule {
  id: string;
  keywords: string[];
  phrases: string[];
  weight: number;
  buildReply: () => BotReply;
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[n];
}

function scoreIntent(tokens: string[], normalized: string, rule: IntentRule): number {
  let score = 0;

  for (const phrase of rule.phrases) {
    if (normalized.includes(phrase)) {
      score += 3.2 * rule.weight;
    }
  }

  for (const kw of rule.keywords) {
    if (normalized.includes(kw)) {
      score += 1.6 * rule.weight;
      continue;
    }
    // Lightweight fuzzy match for minor typos
    for (const token of tokens) {
      if (token.length >= 4 && kw.length >= 4 && editDistance(token, kw) <= 1) {
        score += 1.0 * rule.weight;
        break;
      }
    }
  }

  return score;
}

const INTENT_RULES: IntentRule[] = [
  {
    id: 'dccf',
    weight: 1.15,
    phrases: [
      'dynamic conductive charging',
      'carla digital twin',
      'pantograph',
      'segmented rail',
      'flagship research',
      'ev charging',
    ],
    keywords: ['dccf', 'carla', 'pantograph', 'slsqp', 'mpc', 'v2i', '97.64', 'charging', 'ev'],
    buildReply: () => ({
      text: `${FLAGSHIP_SHOWCASE.title} (DCCF) is Sivakarthik's flagship CARLA Digital Twin research. It models a side-extending lateral pantograph and safety-gated 12 m V2I segmented road rail, achieving a 97.64% contact ratio across N=500 Monte Carlo runs with a 1 Hz SLSQP Model Predictive Controller for real-time thermal regulation.`,
      spokenSummary:
        'DCCF is Sivakarthik’s flagship CARLA digital twin for dynamic conductive EV charging, achieving a 97.64 percent contact ratio across 500 runs with 1 hertz SLSQP thermal control.',
      actions: [
        { label: 'Jump to Showcase', type: 'scroll', target: '[data-section="showcase"]' },
        { label: 'Inspect DCCF Case Study', type: 'project', target: 'dccf-carla' },
      ],
    }),
  },
  {
    id: 'idc-robocon-awards',
    weight: 1.1,
    phrases: [
      'idc robocon',
      'tokyo',
      'smart mobility',
      'virtual vahana',
      'zerocollision',
      'deepfake',
      'cyberswarm',
      'publications',
      'competitions',
      'awards',
    ],
    keywords: [
      'robocon',
      'tokyo',
      'japan',
      'ieee',
      'iitcee',
      'cyberswarm',
      'q1',
      'hackathon',
      'solvathon',
      'acm',
      'research',
      'paper',
      'publication',
      'award',
    ],
    buildReply: () => ({
      text: `Sivakarthik is an international competitor at IDC Robocon 2026 (Institute of Science Tokyo, Japan), National Level Hackathon Winner & 3rd Prize at Smart Mobility Summit / Virtual Vahana (Team ZeroCollision), and Solvathon Champion. His publications include Physics-Informed Deepfake Detection (IITCEE 2027 / IEEE target) and CyberSwarm-MTD (Q1 journal manuscript).`,
      spokenSummary:
        'Sivakarthik competes at IDC Robocon 2026 in Tokyo, won the National Smart Mobility Hackathon with Team ZeroCollision, and leads IEEE and Q1 research in deepfake detection and CyberSwarm defense.',
      actions: [
        { label: 'View Research & Awards', type: 'scroll', target: '[data-section="research"]' },
      ],
    }),
  },
  {
    id: 'sentinel-x',
    weight: 1.25,
    phrases: ['sentinel x', 'sentinel-x', 'cyber threat', 'threat investigation'],
    keywords: ['sentinel', 'cyber', 'threat', 'soc', 'mitre', 'provenance', 'attack'],
    buildReply: () => ({
      text: `SENTINEL-X is a multi-agent autonomous cyber threat investigation framework. It combines ML anomaly detection, temporal provenance graph attack-path reconstruction (correlating lateral movement and MITRE ATT&CK chains), and confidence-calibrated risk scoring.`,
      spokenSummary:
        'SENTINEL-X is a multi-agent cyber threat investigation framework uniting ML detection, provenance graph attack reconstruction, and confidence-calibrated risk scoring.',
      actions: [
        { label: 'Inspect SENTINEL-X Case Study', type: 'project', target: 'sentinel-x' },
        { label: 'View Projects Grid', type: 'scroll', target: '[data-section="projects"]' },
      ],
    }),
  },
  {
    id: 'vru-crossing',
    weight: 1.2,
    phrases: ['vru crossing', 'pedestrian crossing', 'indian traffic'],
    keywords: ['vru', 'pedestrian', 'crossing', 'bayesian', 'spatiotemporal'],
    buildReply: () => ({
      text: `VRU Crossing Behaviour Prediction is a Bayesian spatiotemporal graph neural network (ST-GNN) built to forecast socially influenced pedestrian and vulnerable road user intent in dense, heterogeneous Indian traffic with calibrated epistemic uncertainty.`,
      spokenSummary:
        'VRU Crossing Prediction uses a Bayesian spatiotemporal graph network to forecast pedestrian intent and uncertainty in mixed Indian traffic.',
      actions: [
        { label: 'Inspect VRU Case Study', type: 'project', target: 'vru-crossing' },
        { label: 'View Projects Grid', type: 'scroll', target: '[data-section="projects"]' },
      ],
    }),
  },
  {
    id: 'projects',
    weight: 1.05,
    phrases: ['selected projects', 'siva assistant', 'ev oracle'],
    keywords: [
      'siva',
      'playwright',
      'n8n',
      'deepseek',
      'qwen',
      'oracle',
      'projects',
      'built',
      'portfolio',
    ],
    buildReply: () => ({
      text: `Key systems include: (1) DCCF — CARLA Digital Twin for dynamic EV charging; (2) SIVA — local multi-agent AI orchestrator using Playwright, n8n, DeepSeek & Qwen; (3) SENTINEL-X — graph-based autonomous cyber threat investigation; (4) VRU Crossing Prediction — Bayesian spatiotemporal graph network for mixed Indian traffic; and EV-ORACLE DYNAMIC (Techfest IIT Bombay).`,
      spokenSummary:
        'His featured systems include the DCCF digital twin, SIVA local multi-agent orchestrator, SENTINEL-X cyber defense engine, and Bayesian VRU crossing prediction.',
      actions: [
        { label: 'View Projects Grid', type: 'scroll', target: '[data-section="projects"]' },
        { label: 'Open SIVA Case Study', type: 'project', target: 'siva-assistant' },
      ],
    }),
  },
  {
    id: 'stack',
    weight: 1.05,
    phrases: ['tech stack', 'programming languages', 'frameworks', 'tools'],
    keywords: [
      'stack',
      'skills',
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
    buildReply: () => ({
      text: `Sivakarthik's core stack spans AI & Vision (${ABOUT_CONTENT.stackCategories[0].items.join(', ')}), Robotics & Simulation (${ABOUT_CONTENT.stackCategories[1].items.join(', ')}), and Systems & Web (${ABOUT_CONTENT.stackCategories[2].items.join(', ')}).`,
      spokenSummary:
        'His core stack combines PyTorch, YOLOv8, and OpenCV for vision; ROS 2 Jazzy, CARLA, Gazebo, and MuJoCo for robotics; plus Python, C++, TypeScript, and React.',
      actions: [
        { label: 'Explore Capabilities', type: 'scroll', target: '[data-section="about"]' },
      ],
    }),
  },
  {
    id: 'hire-contact',
    weight: 1.15,
    phrases: ['summer 2027', 'how to contact', 'hire', 'get in touch', 'resume'],
    keywords: [
      'hire',
      'contact',
      'email',
      'linkedin',
      'github',
      'resume',
      'cv',
      'internship',
      'available',
      'availability',
      '2027',
      'reach',
      'collaborate',
    ],
    buildReply: () => ({
      text: `Sivakarthik is available for Summer 2027 research internships and AI / Robotics engineering roles. You can reach him directly at ${PORTFOLIO_PROFILE.email}, connect on LinkedIn, or inspect his interactive Resume preview right now.`,
      spokenSummary:
        'Sivakarthik is open to Summer 2027 research internships and AI or robotics roles. You can preview his resume or copy his email directly below.',
      actions: [
        { label: 'Preview Resume', type: 'resume' },
        { label: 'Copy Email', type: 'copyEmail' },
        { label: 'Jump to Contact', type: 'scroll', target: '[data-section="contact"]' },
      ],
    }),
  },
  {
    id: 'who-is',
    weight: 0.95,
    phrases: ['who is sivakarthik', 'tell me about him', 'about sivakarthik', 'education', 'cgpa'],
    keywords: [
      'who',
      'about',
      'sivakarthik',
      'baskar',
      'amrita',
      'cgpa',
      '9.20',
      'btech',
      'cse',
      'bio',
      'background',
      'hello',
      'hi',
    ],
    buildReply: () => ({
      text: `${PORTFOLIO_PROFILE.name} is a ${PORTFOLIO_PROFILE.degree} student at ${PORTFOLIO_PROFILE.university} (${PORTFOLIO_PROFILE.cgpa} CGPA). He specializes in autonomous vehicles, intelligent transportation systems, multi-agent AI, and physical robotics.`,
      spokenSummary:
        'Sivakarthik Baskar is a B.Tech Computer Science student with an AI and ML minor and a 9.20 CGPA at Amrita Vishwa Vidyapeetham, specializing in autonomous vehicles, multi-agent AI, and robotics.',
      actions: [
        { label: 'About & Metrics', type: 'scroll', target: '[data-section="about"]' },
        { label: 'Preview Resume', type: 'resume' },
      ],
    }),
  },
];

/**
 * Optional Live LLM Adapter Hook:
 * Set `VITE_GEMINI_API_KEY` in `.env` to enable live Gemini Flash responses backed by
 * `portfolio.ts` context, with automatic zero-key fallback to the local weighted brain.
 */
async function tryGeminiFlash(query: string): Promise<BotReply | null> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey) return null;

  try {
    const context = JSON.stringify({
      profile: PORTFOLIO_PROFILE,
      about: ABOUT_CONTENT,
      showcase: FLAGSHIP_SHOWCASE,
      projects: SELECTED_PROJECTS.map((p) => ({
        title: p.title,
        summary: p.summary,
        metrics: p.metrics,
        stack: p.stack,
      })),
      research: RESEARCH_MILESTONES,
      awards: AWARDS_AND_HONORS,
    });

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `You are SIVA-BOT, the sleek 3D studio companion for Sivakarthik Baskar's portfolio. Answer concisely in 2-3 sentences using ONLY these facts: ${context}\n\nQuestion: ${query}`,
                },
              ],
            },
          ],
        }),
      },
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!replyText) return null;

    return {
      text: replyText,
      spokenSummary: replyText.split(/(?<=[.!?])\s+/).slice(0, 2).join(' '),
    };
  } catch {
    return null;
  }
}

export async function queryPortfolioBrain(query: string): Promise<BotReply> {
  const liveReply = await tryGeminiFlash(query);
  if (liveReply) return liveReply;

  const normalized = query.toLowerCase().trim();
  const tokens = normalized.split(/[^a-z0-9.+]+/).filter(Boolean);

  let bestRule = INTENT_RULES[INTENT_RULES.length - 1];
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    const s = scoreIntent(tokens, normalized, rule);
    if (s > bestScore) {
      bestScore = s;
      bestRule = rule;
    }
  }

  if (bestScore < 0.8) {
    return {
      text: `I can walk you through Sivakarthik's CARLA EV charging framework (DCCF), IDC Robocon 2026 in Tokyo, multi-agent AI projects like SIVA & SENTINEL-X, his tech stack, or Summer 2027 hiring availability. Try one of the quick prompts below!`,
      spokenSummary:
        'Ask me about Sivakarthik’s DCCF EV simulation, IDC Robocon Tokyo, multi-agent AI projects, tech stack, or Summer 2027 availability.',
      actions: [
        { label: 'Preview Resume', type: 'resume' },
        { label: 'Explore Projects', type: 'scroll', target: '[data-section="projects"]' },
      ],
    };
  }

  return bestRule.buildReply();
}

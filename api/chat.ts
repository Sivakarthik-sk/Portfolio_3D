interface IncomingReq {
  method?: string;
  body?: {
    message?: string;
    language?: 'en' | 'ta';
    history?: { role: 'user' | 'bot'; text: string }[];
  };
}

interface OutgoingRes {
  status: (code: number) => OutgoingRes;
  json: (payload: unknown) => void;
}

const PORTFOLIO_FACTS = `
Sivakarthik Baskar — AI, Robotics & Autonomous Systems Engineer.
Education: B.Tech Computer Science & Engineering (Minor in AI/ML) at Amrita Vishwa Vidyapeetham, CGPA 9.20 / 10.0. Location: Coimbatore / Nagercoil, India.
Availability: Summer 2027 Research Internships & AI/Robotics roles. Email: sivakarthikbaskar@gmail.com.
GitHub: https://github.com/Sivakarthik-sk | LinkedIn: https://www.linkedin.com/in/sivakarthik-baskar-068516329.

Flagship Research — Dynamic Conductive Charging Framework (DCCF):
- CARLA Digital Twin simulation of a side-extending lateral pantograph and segmented 12m V2I conductive EV road rail.
- 97.64% contact ratio across N=500 Monte Carlo runs; 1 Hz SLSQP Model Predictive Control (MPC) thermal & current regulation.

Projects:
1. Dynamic Conductive Charging (CARLA Digital Twin) — CARLA, Python, SciPy SLSQP, V2I Telemetry, ROS 2.
2. SIVA — Self-Improving Virtual Assistant — 100% local multi-agent AI orchestrator using Python, TypeScript, Playwright, n8n, DeepSeek, Qwen.
3. SENTINEL-X — Multi-agent autonomous cyber threat investigation framework with ML anomaly detection, provenance graph attack reconstruction (MITRE ATT&CK), confidence-aware risk scoring.
4. VRU Crossing Behaviour Prediction — Bayesian spatiotemporal graph neural network (PyTorch, OpenCV, YOLOv8) for heterogeneous Indian traffic.
5. EV-ORACLE DYNAMIC — Techfest IIT Bombay finalist geospatial EV charging demand system.

Research & Competitions:
- IDC Robocon 2026 (Institute of Science Tokyo, Japan) — International Robotics Competitor.
- Physics-Informed Deepfake Detection (IITCEE 2027 / IEEE Target) — Lead Author, multi-modal optical-flow consistency.
- CyberSwarm-MTD (Q1 Peer-Reviewed Journal Manuscript) — Swarm-intelligence Moving Target Defense for edge computing.
- Smart Mobility Summit / Virtual Vahana (Team ZeroCollision) — National Level Hackathon Winner & 3rd Prize.
- Solvathon Champion (Elite Innovator), Amrita Inno Spark 2K26, ACM Member, Amrita Smart Labs / Live-in-Labs.

Tech Stack:
- AI & Vision: PyTorch, OpenCV, YOLOv8, MediaPipe.
- Robotics & Simulation: ROS 2 Jazzy, CARLA, Gazebo, MuJoCo, Fusion 360.
- Systems & Web: Python, C++, TypeScript, React, Electron.js, Playwright.
`.trim();

function buildSystemPrompt(language: 'en' | 'ta') {
  const langInstruction =
    language === 'ta'
      ? 'Respond in natural, contemporary conversational Tamil (with common English technical terms like CARLA, ROS 2, PyTorch kept crisp).'
      : 'Respond in crisp, natural conversational English.';

  return `You are SIVA-BOT, the interactive 3D robot assistant on Sivakarthik Baskar's portfolio.
${langInstruction}
Strictly rely ONLY on these verified facts (never invent companies, GPAs, or awards):
${PORTFOLIO_FACTS}

Return ONLY valid JSON with this exact shape:
{
  "reply": "2-4 concise sentences answering the user.",
  "speechText": "Clean 1-3 sentence spoken version without URLs, markdown, or brackets.",
  "mood": "talk" | "happy" | "focused",
  "actions": [{ "label": "Short CTA", "type": "scroll" | "link" | "modal", "target": "..." }]
}
Valid modal targets: "contact", "resume", "project:dccf-carla", "project:siva-assistant", "project:sentinel-x", "project:vru-crossing".
Valid scroll targets: "[data-section=\\"about\\"]", "[data-section=\\"showcase\\"]", "[data-section=\\"projects\\"]", "[data-section=\\"research\\"]", "[data-section=\\"contact\\"]".`;
}

export default async function handler(req: IncomingReq, res: OutgoingRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = req.body ?? {};
  const message = (body.message ?? '').trim();
  const language = body.language === 'ta' ? 'ta' : 'en';
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

  if (!message) {
    res.status(400).json({ fallback: true, error: 'Empty message' });
    return;
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const compatKey = process.env.OPENAI_COMPATIBLE_API_KEY;
  const compatBase =
    process.env.OPENAI_COMPATIBLE_BASE_URL || 'https://api.openai.com/v1';
  const compatModel =
    process.env.OPENAI_COMPATIBLE_MODEL || 'gpt-4o-mini';

  if (!geminiKey && !compatKey) {
    res.status(200).json({ fallback: true });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    let rawJsonText = '';

    if (geminiKey) {
      const contents = [
        ...history.map((h) => ({
          role: h.role === 'bot' ? 'model' : 'user',
          parts: [{ text: h.text }],
        })),
        { role: 'user', parts: [{ text: message }] },
      ];

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: buildSystemPrompt(language) }],
            },
            contents,
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.4,
              maxOutputTokens: 320,
            },
          }),
        },
      );

      if (!geminiRes.ok) {
        res.status(200).json({ fallback: true });
        return;
      }

      const data = (await geminiRes.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      rawJsonText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    } else if (compatKey) {
      const messages = [
        { role: 'system', content: buildSystemPrompt(language) },
        ...history.map((h) => ({
          role: h.role === 'bot' ? 'assistant' : 'user',
          content: h.text,
        })),
        { role: 'user', content: message },
      ];

      const compatRes = await fetch(
        `${compatBase.replace(/\/$/, '')}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${compatKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: compatModel,
            messages,
            temperature: 0.4,
            response_format: { type: 'json_object' },
          }),
        },
      );

      if (!compatRes.ok) {
        res.status(200).json({ fallback: true });
        return;
      }

      const data = (await compatRes.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      rawJsonText = data.choices?.[0]?.message?.content ?? '';
    }

    const parsed = JSON.parse(rawJsonText) as {
      reply?: string;
      speechText?: string;
      mood?: 'talk' | 'happy' | 'focused';
      actions?: { label: string; type: 'scroll' | 'link' | 'modal'; target: string }[];
    };

    if (!parsed.reply) {
      res.status(200).json({ fallback: true });
      return;
    }

    res.status(200).json({
      fallback: false,
      reply: parsed.reply,
      speechText: parsed.speechText || parsed.reply,
      mood: parsed.mood || 'talk',
      actions: Array.isArray(parsed.actions) ? parsed.actions.slice(0, 3) : [],
    });
  } catch {
    res.status(200).json({ fallback: true });
  } finally {
    clearTimeout(timer);
  }
}

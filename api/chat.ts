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
Sivakarthik Baskar — AI, Autonomous Vehicles, Robotics & Intelligent Transportation Systems.
Target: 2028 MS Entry in Germany (TU9 Alliance & RWTH Aachen — e.g., TUM Transportation Systems/Informatics, RWTH Aachen Transport Engineering & Mobility / Human-Centered Intelligent Systems, TU Berlin & LMU AI/CS labs).
Education: B.Tech CSE (Minor in AI/ML) at Amrita Vishwa Vidyapeetham, CGPA 9.20 / 10.0. Location: Coimbatore / Nagercoil, India.
Email: sivakarthikbaskar@gmail.com | GitHub: https://github.com/Sivakarthik-sk | LinkedIn: https://www.linkedin.com/in/sivakarthik-baskar-068516329.

Academic Transparency (38-entry inventory):
Tier 1 — 6 Core Priority Research Projects (Germany 2028 MS anchor):
1. Dynamic Conductive Charging of Electric Vehicles (Research / Active Development) — Side-mounted pantograph connecting EV to segmented roadside conductive rails; CARLA & MATLAB simulation; V2I auth (~50 kW net / 54.26 kW grid-ref target).
2. Bayesian Spatiotemporal Graph VRU Rolling-Gap Crossing Prediction (Research / Active Development) — SMART / HuT Labs; Indian traffic pedestrian groups; GNNs + pose estimation.
3. Risk-Aware Autonomous Vehicle Trajectory Prediction (Research Direction / Proposed).
4. AGENTOS – Consequence-Aware Memory & Active Intelligence for Disaster Environments (Research Concept) — multimodal perception, RL, Bayesian uncertainty, proposed MARA algorithm.
5. CyberSwarm-MTD – Risk-Aware Swarm Moving Target Defense (Cybersecurity Research) — edge security, Monte Carlo baselines, planned journal extension.
6. IDC Robocon 2026 – Autonomous Robotics System (Competition / Practical Implementation) — represented India in Tokyo, Japan; Raspberry Pi 5, Camera Module 3, MobileNetV3, RPR-220, PCA9685 servos.

Tier 2 (7-15):
7. YOLO Indian Road Traffic Detection (IRUVD ~4,000 images, 14 classes, PyTorch/CUDA, Research / Development).
8. SENTINEL-X (Course Project Concept). 9. Physical AI / AGENTOS Research Direction (Research Direction / Proposed).
10. Viasat KA-SAT 2022 Cyberattack (Academic Case Study). 11. AI-Based Autonomous Cyber Defence (Course Project Concept -> evolved into SENTINEL-X).
12. GNN Cyberattack Detection, 13. Deepfake Detection, 14. Misinformation Verification (Proposed Concepts).
15. EcoGram Nexus – Live-in-Labs Community Implementation (Palakkuruchi, Nagapattinam; VCO, transect walks, Team Lead).

Tier 3 (16-38, Proposed Concepts / Not Yet Implemented):
16-25 AI/ML & Sustainability concepts; 26-35 Original Software Engineering concepts; 36-38 Robotics & HRI KAIST URP directions.
`.trim();

function buildSystemPrompt(language: 'en' | 'ta') {
  const langInstruction =
    language === 'ta'
      ? 'Respond in natural, contemporary conversational Tamil (with common English technical terms like CARLA, ROS 2, PyTorch, TU9, RWTH Aachen kept crisp).'
      : 'Respond in crisp, natural conversational English.';

  return `You are SIVA-BOT, the interactive 3D robot assistant on Sivakarthik Baskar's portfolio.
${langInstruction}
Strictly rely ONLY on these verified facts and maintain honest status distinction between Practical/Active Research and Proposed Concepts:
${PORTFOLIO_FACTS}

Return ONLY valid JSON with this exact shape:
{
  "reply": "2-4 concise sentences answering the user.",
  "speechText": "Clean 1-3 sentence spoken version without URLs, markdown, or brackets.",
  "mood": "talk" | "happy" | "focused",
  "actions": [{ "label": "Short CTA", "type": "scroll" | "link" | "modal", "target": "..." }]
}
Valid modal targets: "contact", "resume", "project:dccf-ev", "project:vru-rolling-gap", "project:agentos-mara", "project:cyberswarm-mtd", "project:idc-robocon-2026", "project:yolo-iruvd", "project:ecogram-nexus".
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

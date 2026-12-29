interface IncomingReq {
  method?: string;
  body?: {
    text?: string;
    language?: 'en' | 'ta';
  };
}

interface OutgoingRes {
  status: (code: number) => OutgoingRes;
  json: (payload: unknown) => void;
  send: (payload: unknown) => void;
  setHeader: (key: string, value: string) => void;
}

/**
 * Optional Server-Side Neural TTS Hook (/api/tts)
 * Safely returns 501 unless TTS_API_KEY + TTS_PROVIDER + TTS_API_URL are configured in Vercel.
 */
export default async function handler(req: IncomingReq, res: OutgoingRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.TTS_API_KEY;
  const provider = process.env.TTS_PROVIDER;
  const apiUrl = process.env.TTS_API_URL;

  if (!apiKey || !provider || !apiUrl) {
    res.status(501).json({
      configured: false,
      message: 'Neural TTS provider not configured; client browser TTS active.',
    });
    return;
  }

  const text = (req.body?.text ?? '').trim();
  const language = req.body?.language === 'ta' ? 'ta' : 'en';
  if (!text) {
    res.status(400).json({ error: 'Missing text' });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const upstream = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'xi-api-key': apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        text,
        language,
        provider,
      }),
    });

    if (!upstream.ok) {
      res.status(502).json({ error: 'Upstream TTS failed' });
      return;
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/mpeg');
    res.status(200).send(buffer);
  } catch {
    res.status(502).json({ error: 'Upstream TTS timeout' });
  } finally {
    clearTimeout(timer);
  }
}

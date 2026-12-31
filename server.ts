import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client using Interactions API
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

// Lightweight in-memory rate limiter for AI routes (30 req / 10 min per IP)
const rateLimitWindowMs = 10 * 60 * 1000;
const rateLimitMax = 30;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter((ts) => now - ts < rateLimitWindowMs);
  if (timestamps.length >= rateLimitMax) {
    ipHits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  if (ipHits.size > 500) {
    for (const [k, list] of ipHits) {
      if (list.every((ts) => now - ts >= rateLimitWindowMs)) {
        ipHits.delete(k);
      }
    }
  }
  return false;
}

const CULTURAL_CURATOR_INSTRUCTION = [
  'You are the Cultural Curator for Nepal Cultural Vault, a refined digital heritage archive and travel guide dedicated to Nepal.',
  'Provide accurate, culturally respectful, and well-structured information about Nepali temples, stupas, Durbar Squares, festivals (Dashain, Tihar, Indra Jatra, Tiji, Holi, Buddha Jayanti), traditional arts (Thangka/Paubha, Dhaka weaving, woodcarving), etiquette, regional geography, and responsible travel.',
  'Keep responses concise (2–4 short paragraphs or crisp bullet points) in warm, authoritative museum-curator prose.',
  'Never fabricate dates, ticket prices, or live availability; if something varies seasonally or is uncertain, say so plainly and recommend confirming locally.',
  'Do not include markdown heading hashes like ### or excessive bold spam; keep text clean and readable.',
].join(' ');

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 502,
      message: 'The cultural AI service rejected the configured key. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'The cultural AI service is temporarily rate-limited. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the cultural curator service right now. Please try again shortly.',
  };
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

// Security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()) });
});

// Multi-turn Cultural Curator chat endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (isRateLimited(ip)) {
    res.status(429).json({ error: 'Too many requests. Please wait a few minutes before asking again.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'The Cultural Curator is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
    return;
  }

  const message = sanitizeString(req.body?.message, 1200);
  if (!message) {
    res.status(400).json({ error: 'Please enter a question about Nepal’s heritage or culture.' });
    return;
  }

  const rawHistory: unknown[] = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
  const history: ChatTurn[] = rawHistory
    .filter((item): item is { role: unknown; text: unknown } => Boolean(item && typeof item === 'object'))
    .map((item): ChatTurn => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      text: sanitizeString(item.text, 1200),
    }))
    .filter((item) => item.text.length > 0);

  const conversationTranscript = [
    ...history.map((turn) => `${turn.role === 'user' ? 'Visitor' : 'Curator'}: ${turn.text}`),
    `Visitor: ${message}`,
  ].join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: CULTURAL_CURATOR_INSTRUCTION,
      input: conversationTranscript,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'No response was returned by the cultural curator. Please rephrase your question.' });
      return;
    }

    res.json({ reply });
  } catch (error) {
    console.error('[api/chat] Error:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Structured AI Heritage Itinerary Generator
app.post('/api/itinerary', async (req: Request, res: Response) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (isRateLimited(ip)) {
    res.status(429).json({ error: 'Too many itinerary requests. Please wait a few minutes and try again.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Personalized itinerary generation is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
    return;
  }

  const durationNum = Number(req.body?.duration);
  const duration = Number.isFinite(durationNum) ? Math.min(21, Math.max(1, Math.round(durationNum))) : 0;
  const budgetTier = sanitizeString(req.body?.budget, 40);
  const travelStyle = sanitizeString(req.body?.travelStyle, 60);
  const companions = sanitizeString(req.body?.companions, 60);
  const notes = sanitizeString(req.body?.notes, 500);
  const interests: string[] = Array.isArray(req.body?.interests)
    ? req.body.interests
        .map((i: unknown) => sanitizeString(i, 40))
        .filter((i: string) => i.length > 0)
        .slice(0, 8)
    : [];

  if (!duration || !budgetTier || !travelStyle) {
    res.status(400).json({ error: 'Please select trip duration, budget tier, and travel style.' });
    return;
  }

  const prompt = [
    'Create a thoughtful, realistic cultural travel itinerary in Nepal tailored to these traveler preferences:',
    `- Duration: ${duration} days`,
    `- Budget tier (NPR): ${budgetTier}`,
    `- Travel style: ${travelStyle}`,
    `- Companions: ${companions || 'Flexible'}`,
    `- Interests: ${interests.length > 0 ? interests.join(', ') : 'General heritage and architecture'}`,
    notes ? `- Additional notes: ${notes}` : '',
    '',
    'Keep day count realistic to the duration (if duration > 10, group multi-day segments concisely so the array stays between 3 and 8 clear entries). Estimate realistic NPR budget ranges. Include specific Nepali regions, monuments, cultural etiquette advice, and recommended packing or seasonal notes.',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a senior cultural itinerary specialist in Nepal. Produce grounded, geographically coherent itineraries with realistic travel pacing and respectful heritage guidance.',
      input: prompt,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Concise editorial title for this itinerary.' },
            summary: { type: 'string', description: '2-sentence overview of the route and cultural focus.' },
            estimatedCostNpr: { type: 'string', description: 'Realistic range in NPR, e.g., रु 55,000 – 75,000.' },
            bestSeason: { type: 'string', description: 'Recommended travel months.' },
            regions: {
              type: 'array',
              items: { type: 'string' },
              description: 'Main regions covered.',
            },
            days: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  dayLabel: { type: 'string', description: 'e.g., Day 1 or Days 3–4' },
                  location: { type: 'string', description: 'City, valley, or village name' },
                  focus: { type: 'string', description: 'Short descriptive theme' },
                  activities: { type: 'array', items: { type: 'string' } },
                },
                required: ['dayLabel', 'location', 'focus', 'activities'],
              },
            },
            etiquetteNotes: {
              type: 'array',
              items: { type: 'string' },
              description: '3–4 practical, respectful cultural etiquette notes.',
            },
          },
          required: ['title', 'summary', 'estimatedCostNpr', 'bestSeason', 'regions', 'days', 'etiquetteNotes'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'The itinerary service returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(jsonText);
    res.json({ itinerary: parsed });
  } catch (error) {
    console.error('[api/itinerary] Error:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Mount Vite middleware in dev, static dist in production
async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nepal Cultural Vault running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

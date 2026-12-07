// GIM AI assistant – serverless endpoint (Vercel Node function; also served by Vite in dev).
// Turns a free-text request ("أبغى بادل مبتدئات الخميس المغرب قريب مني") into a structured
// search intent with Claude. Matching and booking stay in the app, so the player always
// confirms before anything is booked. Without ANTHROPIC_API_KEY it returns 503 and the
// app falls back to its built-in offline parser.
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

const INTENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    sport: { type: 'string', enum: ['padel', 'tennis', 'running', 'volleyball', 'any'] },
    level: { type: 'string', enum: ['beginner', 'intermediate', 'advanced', 'mine', 'any'] },
    dates: { type: 'array', items: { type: 'string', description: 'YYYY-MM-DD' } },
    timeOfDay: { type: 'string', enum: ['morning', 'afternoon', 'evening', 'night', 'any'] },
    nearMe: { type: 'boolean' },
    freeOnly: { type: 'boolean' },
    maxPrice: { type: 'integer', description: 'Max price in SAR, or -1 for no limit' },
    wantsBooking: { type: 'boolean' },
    offTopic: { type: 'boolean' },
    reply: { type: 'string' },
  },
  required: ['sport', 'level', 'dates', 'timeOfDay', 'nearMe', 'freeOnly', 'maxPrice', 'wantsBooking', 'offTopic', 'reply'],
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function systemPrompt(today) {
  const d = new Date(`${today}T12:00:00Z`);
  return `You are the booking assistant inside GIM – Girls in Motion, a women-only sports booking app in Jeddah, Saudi Arabia.
Read the player's message (Arabic – often Saudi/Hijazi dialect – or English) and extract what activity she is looking for.

Today is ${WEEKDAYS[d.getUTCDay()]} ${today}. The Saudi weekend is Friday and Saturday.
Sports in the app: padel, tennis, running, volleyball. Anything else -> sport "any".
- level: "mine" when she says "my level"/"مستواي"/"يناسب مستواي"; beginner = مبتدئة/مبتدئات, intermediate = متوسطة, advanced = متقدمة/محترفة.
- dates: every calendar date (YYYY-MM-DD) she asks for, within the next 14 days. A weekday name means its next occurrence (today counts). "بكرة"/"tomorrow" = tomorrow, "الويكند"/"weekend" = the coming Friday and Saturday, "هالأسبوع"/"this week" = the next 7 days. Empty array when she gives no day.
- timeOfDay: morning = الصبح/الصباح/الفجر, afternoon = الظهر/العصر, evening = المغرب/العصرية المتأخرة/sunset (about 4:30–8 pm), night = الليل/بالليل/العشاء. "any" if not stated.
- nearMe: true for "قريب مني"/"near me"/"close to me".
- freeOnly: true for مجاني/free. maxPrice: a stated budget in SAR, else -1.
- wantsBooking: true if she wants it booked ("احجزي لي", "book it", "سجليني") or clearly wants to go ("أبغى"/"I want").
- offTopic: true only if the message has nothing to do with finding or booking sports activities.
- reply: ONE short, warm sentence in the same language and dialect as the player that restates what you will look for (or, if offTopic, politely says you can only help find and book activities). No emojis, no promises that something is booked.`;
}

export async function runAssistant({ message, today, probe }) {
  if (probe) return { ready: Boolean(process.env.ANTHROPIC_API_KEY) };
  if (!process.env.ANTHROPIC_API_KEY) {
    const err = new Error('ANTHROPIC_API_KEY is not set');
    err.status = 503;
    throw err;
  }
  const text = String(message || '').slice(0, 500).trim();
  if (!text) {
    const err = new Error('Empty message');
    err.status = 400;
    throw err;
  }
  const day = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : new Date().toISOString().slice(0, 10);
  const client = new Anthropic();

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 2048,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: INTENT_SCHEMA } },
    system: systemPrompt(day),
    messages: [{ role: 'user', content: text }],
  });

  if (response.stop_reason === 'refusal') {
    const err = new Error('The model declined this request');
    err.status = 422;
    throw err;
  }
  const out = response.content.find((b) => b.type === 'text');
  if (!out) {
    const err = new Error('No output from the model');
    err.status = 502;
    throw err;
  }
  return { intent: JSON.parse(out.text), model: response.model };
}

// Vercel Node.js function handler.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    res.end();
    return;
  }
  try {
    let body = req.body;
    if (!body || typeof body === 'string') {
      const raw = typeof body === 'string' ? body : await new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (c) => { data += c; if (data.length > 10000) req.destroy(); });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      body = raw ? JSON.parse(raw) : {};
    }
    const result = await runAssistant(body);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result));
  } catch (err) {
    res.statusCode = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message || 'Assistant error' }));
  }
}

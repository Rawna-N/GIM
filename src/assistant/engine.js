// GIM assistant engine: understands a request (Claude via /api/assistant, or the offline
// keyword parser below) and ranks matching events. Booking is done by the chat UI after
// the player confirms.
import { HOME_AREAS, LOCATIONS, distanceKm, levelFit } from '../data/sports.js';
import { addDays, eventDateTime, isPast, todayISO } from '../utils/date.js';

export const EMPTY_INTENT = {
  sport: 'any', level: 'any', dates: [], timeOfDay: 'any', nearMe: false,
  freeOnly: false, maxPrice: -1, wantsBooking: false, offTopic: false, reply: '',
};

// Normalise Arabic spelling variants so keyword matching is forgiving.
export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '') // harakat + tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/\s+/g, ' ');
}

const has = (text, words) => words.some((w) => text.includes(w));

const SPORT_WORDS = {
  padel: ['padel', 'paddle', 'بادل', 'بادل'],
  tennis: ['tennis', 'تنس'],
  running: ['run', 'jog', 'جري', 'ركض', 'مشي', 'هروله'],
  volleyball: ['volley', 'طائره', 'طايره', 'فولي', 'فوليبول'],
};
const LEVEL_WORDS = {
  mine: ['my level', 'مستواي', 'مستوايه', 'على مستواي', 'يناسبني'],
  beginner: ['beginner', 'newbie', 'مبتدي', 'مبتدئ', 'مبتديه', 'مبتدئه', 'مبتدئات', 'مبتديات', 'جديده'],
  intermediate: ['intermediate', 'متوسط'],
  advanced: ['advanced', 'pro ', 'متقدم', 'محترف'],
};
const DAY_WORDS = [
  [0, ['sunday', 'الاحد', 'احد']],
  [1, ['monday', 'الاثنين', 'الاتنين', 'اثنين']],
  [2, ['tuesday', 'الثلاثاء', 'الثلاثا', 'ثلاثاء']],
  [3, ['wednesday', 'الاربعاء', 'الاربعا', 'اربعاء']],
  [4, ['thursday', 'الخميس', 'خميس']],
  [5, ['friday', 'الجمعه', 'جمعه']],
  [6, ['saturday', 'السبت', 'سبت']],
];
const TIME_WORDS = {
  morning: ['morning', 'صباح', 'الصبح', 'صبح', 'الفجر', 'بدري'],
  afternoon: ['afternoon', 'noon', 'الظهر', 'ظهر', 'العصر', 'عصر'],
  evening: ['evening', 'sunset', 'المغرب', 'مغرب', 'المغربيه', 'عصريه'],
  night: ['night', 'tonight', 'الليل', 'بالليل', 'ليل', 'العشاء', 'عشا', 'الليله'],
};

// Offline parser (used when the Claude endpoint is not configured or unreachable).
export function parseLocal(message, today = todayISO()) {
  const text = ` ${normalize(message)} `;
  const intent = { ...EMPTY_INTENT, dates: [] };
  const base = new Date(`${today}T12:00:00`);

  for (const [id, words] of Object.entries(SPORT_WORDS)) if (has(text, words)) { intent.sport = id; break; }
  for (const [id, words] of Object.entries(LEVEL_WORDS)) if (has(text, words)) { intent.level = id; break; }
  for (const [id, words] of Object.entries(TIME_WORDS)) if (has(text, words)) { intent.timeOfDay = id; break; }

  const dates = new Set();
  if (has(text, ['today', 'tonight', 'اليوم', 'الليله'])) dates.add(today);
  if (has(text, ['tomorrow', 'بكره', 'بكرا', 'غدا', 'باكر'])) dates.add(addDays(1, base));
  if (has(text, ['weekend', 'ويكند', 'الويكند', 'نهايه الاسبوع', 'اخر الاسبوع'])) {
    [5, 6].forEach((wd) => dates.add(addDays((wd - base.getDay() + 7) % 7, base)));
  }
  if (has(text, ['this week', 'هالاسبوع', 'هذا الاسبوع', 'الاسبوع ذا'])) {
    for (let i = 0; i < 7; i += 1) dates.add(addDays(i, base));
  }
  if (has(text, ['next week', 'الاسبوع الجاي', 'الاسبوع القادم'])) {
    for (let i = 7; i < 14; i += 1) dates.add(addDays(i, base));
  }
  for (const [wd, words] of DAY_WORDS) {
    if (has(text, words.map((w) => (w.length <= 4 ? ` ${w} ` : w)))) dates.add(addDays((wd - base.getDay() + 7) % 7, base));
  }
  intent.dates = [...dates].sort();

  intent.nearMe = has(text, ['near', 'close to me', 'nearby', 'قريب', 'جنبي', 'حولي', 'قريبه']);
  intent.freeOnly = has(text, ['free', 'مجان', 'ببلاش', 'بلاش']);
  const budget = text.match(/(?:under|below|less than|max|تحت|اقل من|ما يزيد عن|حدود)\s*(\d{1,4})/);
  if (budget) intent.maxPrice = Number(budget[1]);
  intent.wantsBooking = has(text, ['book', 'sign me', 'reserve', 'i want', 'احجز', 'سجلي', 'سجليني', 'ابغى', 'ابغي', 'ابي ', 'اريد', 'ودي']);
  intent.offTopic = intent.sport === 'any' && intent.level === 'any' && !intent.dates.length && intent.timeOfDay === 'any'
    && !intent.nearMe && !intent.freeOnly && intent.maxPrice < 0
    && !has(text, ['activity', 'event', 'sport', 'class', 'نشاط', 'فعاليه', 'لقاء', 'رياضه', 'تمرين', 'كلاس', 'لعب', 'العب']);
  return intent;
}

// Ask Claude through the serverless endpoint; null means "use the offline parser".
export async function parseWithClaude(message, { timeoutMs = 20000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, today: todayISO() }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.intent) return null;
    return { ...EMPTY_INTENT, ...json.intent, dates: Array.isArray(json.intent.dates) ? json.intent.dates : [] };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const TIME_RANGES = { morning: [300, 719], afternoon: [720, 989], evening: [990, 1199], night: [1200, 1439] };
const minutesOf = (time) => { const [h, m] = String(time || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const weekdayOf = (iso) => new Date(`${iso}T12:00:00`).getDay();

// Rank upcoming events for an intent. If nothing matches exactly, constraints are relaxed one
// by one (time → exact date → day → level → price) and `relaxed` lists what was dropped.
export function findMatches(intent, { events, seatsLeft, quizResults, homeArea, findConflict }) {
  const home = HOME_AREAS.find((a) => a.id === homeArea) || HOME_AREAS[0];
  const pool = events.filter((e) => e.status !== 'deleted' && !isPast(e));
  const playerLevel = (sport) => quizResults[sport]?.level;

  const checks = {
    sport: (e) => intent.sport === 'any' || e.sport === intent.sport,
    level: (e) => {
      if (intent.level === 'any') return true;
      if (intent.level === 'mine') return levelFit(e.level, playerLevel(e.sport)) !== 'harder' && levelFit(e.level, playerLevel(e.sport)) !== 'easier';
      return e.level === 'all' || e.level === intent.level;
    },
    date: (e) => !intent.dates.length || intent.dates.includes(e.date),
    weekday: (e) => !intent.dates.length || intent.dates.map(weekdayOf).includes(weekdayOf(e.date)),
    time: (e) => {
      if (intent.timeOfDay === 'any') return true;
      const [a, b] = TIME_RANGES[intent.timeOfDay] || [0, 1439];
      const m = minutesOf(e.time);
      return m >= a && m <= b;
    },
    price: (e) => (intent.freeOnly ? Number(e.price) === 0 : intent.maxPrice < 0 || Number(e.price) <= intent.maxPrice),
  };

  const plans = [
    { use: ['sport', 'level', 'date', 'time', 'price'], relaxed: [] },
    { use: ['sport', 'level', 'date', 'price'], relaxed: ['time'] },
    { use: ['sport', 'level', 'weekday', 'time', 'price'], relaxed: ['date'] },
    { use: ['sport', 'level', 'time', 'price'], relaxed: ['date'] },
    { use: ['sport', 'level', 'price'], relaxed: ['date', 'time'] },
    { use: ['sport', 'price'], relaxed: ['date', 'time', 'level'] },
    { use: ['sport'], relaxed: ['date', 'time', 'level', 'price'] },
  ];

  const enrich = (e) => {
    const loc = e.locationName ? null : LOCATIONS.find((l) => l.id === e.locationId);
    const km = loc ? distanceKm(home, loc) : null;
    return { event: e, km, left: seatsLeft(e), fit: levelFit(e.level, playerLevel(e.sport)), conflict: findConflict(e) };
  };

  for (const plan of plans) {
    const hits = pool.filter((e) => plan.use.every((c) => checks[c](e))).map(enrich);
    if (!hits.length) continue;
    hits.sort((a, b) => {
      // Bookable first, then (near me) distance, then soonest.
      const ab = (a.left > 0 && !a.conflict ? 0 : 1) - (b.left > 0 && !b.conflict ? 0 : 1);
      if (ab) return ab;
      if (intent.nearMe) {
        const d = (a.km ?? 999) - (b.km ?? 999);
        if (Math.abs(d) > 0.5) return d;
      }
      return eventDateTime(a.event) - eventDateTime(b.event);
    });
    return { results: hits.slice(0, 3), relaxed: plan.relaxed, home };
  }
  return { results: [], relaxed: [], home };
}

// Is the Claude endpoint configured? (cheap probe, no model call)
export async function probeClaude() {
  try {
    const res = await fetch('/api/assistant', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ probe: true }),
    });
    if (!res.ok) return false;
    const json = await res.json();
    return Boolean(json?.ready);
  } catch {
    return false;
  }
}

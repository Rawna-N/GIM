import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import en from '../translations/en.js';
import ar from '../translations/ar.js';
import { buildSeedData, DATA_VERSION, DEMO_PLAYERS } from '../data/seed.js';
import { DEMO_ORGANIZER_ID, DEMO_PLAYER_ID, LOCATIONS, ORGANIZERS } from '../data/sports.js';
import { levelFromScore } from '../data/quizzes.js';
import { addDays, eventDateTime, formatDate, formatTime, isPast } from '../utils/date.js';
import { storage } from '../utils/storage.js';

const DICTS = { en, ar };
const KEYS = { lang: 'gim:lang', theme: 'gim:theme', role: 'gim:role', data: 'gim:data' };

const AppContext = createContext(null);

const uid = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function lookup(dict, key) {
  return key.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), dict);
}

function loadData() {
  const saved = storage.get(KEYS.data);
  if (saved && saved.version === DATA_VERSION && Array.isArray(saved.events)) return saved;
  return buildSeedData();
}

function initialTheme() {
  const saved = storage.getRaw(KEYS.theme);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(() => (storage.getRaw(KEYS.lang) === 'en' ? 'en' : 'ar'));
  const [theme, setThemeState] = useState(initialTheme);
  const [role, setRoleState] = useState(() => storage.getRaw(KEYS.role) || null);
  const [data, setData] = useState(loadData);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  // ---- Settings (persisted independently) ----
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    storage.setRaw(KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171521' : '#8B5CF6');
    storage.setRaw(KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    if (role) storage.setRaw(KEYS.role, role);
    else storage.remove(KEYS.role);
  }, [role]);

  useEffect(() => {
    storage.set(KEYS.data, data);
  }, [data]);

  // Auto-complete confirmed bookings whose event has ended.
  useEffect(() => {
    setData((d) => {
      let changed = false;
      const bookings = d.bookings.map((b) => {
        const ev = d.events.find((e) => e.id === b.eventId);
        if (ev && b.status === 'confirmed' && isPast(ev)) {
          changed = true;
          return { ...b, status: 'completed' };
        }
        return b;
      });
      return changed ? { ...d, bookings } : d;
    });
  }, []);

  const setLang = useCallback((l) => setLangState(l === 'en' ? 'en' : 'ar'), []);
  const setTheme = useCallback((th) => setThemeState(th === 'dark' ? 'dark' : 'light'), []);
  const setRole = useCallback((r) => setRoleState(r), []);

  // ---- i18n helpers ----
  const t = useCallback(
    (key, params) => {
      let str = lookup(DICTS[lang], key);
      if (str == null) str = lookup(en, key);
      if (str == null) return key;
      if (typeof str !== 'string') return str;
      if (params) str = str.replace(/\{(\w+)\}/g, (m, p) => (params[p] ?? m));
      return str;
    },
    [lang]
  );

  // Translate a bilingual field ({en, ar}) or return a plain string.
  const tx = useCallback((field) => {
    if (field == null) return '';
    if (typeof field === 'string') return field;
    return field[lang] ?? field.en ?? field.ar ?? '';
  }, [lang]);

  const formatPrice = useCallback(
    (amount) => (Number(amount) === 0 ? DICTS[lang].common.free : `${Number(amount).toLocaleString('en-US')} ${DICTS[lang].common.sar}`),
    [lang]
  );

  const showToast = useCallback((message, tone = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ message, tone, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // ---- Selectors ----
  const getEvent = useCallback((id) => data.events.find((e) => e.id === id), [data.events]);
  // Accepts an event (preferred) or a venue id. Events created by organizers carry a typed `locationName`.
  const getLocation = useCallback((eventOrId) => {
    if (eventOrId && typeof eventOrId === 'object') {
      if (eventOrId.locationName) return { id: null, name: eventOrId.locationName, district: '' };
      return LOCATIONS.find((l) => l.id === eventOrId.locationId);
    }
    return LOCATIONS.find((l) => l.id === eventOrId);
  }, []);
  const getOrganizer = useCallback((id) => ORGANIZERS[id], []);

  const activeBookingsFor = useCallback(
    (eventId) => data.bookings.filter((b) => b.eventId === eventId && (b.status === 'pending' || b.status === 'confirmed' || b.status === 'completed')),
    [data.bookings]
  );

  const registeredCount = useCallback(
    (event) => (event.baseRegistered || 0) + activeBookingsFor(event.id).length,
    [activeBookingsFor]
  );

  const seatsLeft = useCallback((event) => Math.max(0, event.capacity - registeredCount(event)), [registeredCount]);

  // Player's active booking that overlaps in time with `event` (or null).
  const findConflict = useCallback((event) => {
    const start = eventDateTime(event).getTime();
    const end = start + (Number(event.duration) || 0) * 60000;
    for (const b of data.bookings) {
      if (b.playerId !== DEMO_PLAYER_ID || b.eventId === event.id || !['pending', 'confirmed'].includes(b.status)) continue;
      const other = data.events.find((e) => e.id === b.eventId);
      if (!other || other.status === 'deleted') continue;
      const s2 = eventDateTime(other).getTime();
      const e2 = s2 + (Number(other.duration) || 0) * 60000;
      if (start < e2 && s2 < end) return { booking: b, event: other };
    }
    return null;
  }, [data.bookings, data.events]);

  const waitlistFor = useCallback(
    (eventId) => data.bookings.filter((b) => b.eventId === eventId && b.status === 'waitlisted').sort((a, b) => a.createdAt - b.createdAt),
    [data.bookings]
  );

  // Organizer rating: seeded baseline (weighted as 20 reviews) blended with real reviews.
  const organizerRating = useCallback((orgId) => {
    const base = ORGANIZERS[orgId]?.rating ?? 4.5;
    const reviews = data.bookings.filter((b) => b.review && data.events.find((e) => e.id === b.eventId)?.organizerId === orgId);
    const sum = reviews.reduce((s, b) => s + b.review.organizer, 0);
    return { value: Math.round(((base * 20 + sum) / (20 + reviews.length)) * 10) / 10, count: reviews.length };
  }, [data.bookings, data.events]);

  const venueRating = useCallback((event) => {
    const key = event.locationName ? `n:${event.locationName}` : event.locationId;
    const reviews = data.bookings.filter((b) => {
      if (!b.review) return false;
      const e = data.events.find((x) => x.id === b.eventId);
      return e && (e.locationName ? `n:${e.locationName}` : e.locationId) === key;
    });
    if (!reviews.length) return null;
    return { value: Math.round((reviews.reduce((s, b) => s + b.review.venue, 0) / reviews.length) * 10) / 10, count: reviews.length };
  }, [data.bookings, data.events]);

  const playerName = useCallback(
    (playerId) => (playerId === DEMO_PLAYER_ID ? tx(data.profile.name) : tx(DEMO_PLAYERS[playerId]?.name) || '—'),
    [data.profile.name, tx]
  );

  const playerLevelFor = useCallback(
    (sport) => data.quizResults[sport]?.level || null,
    [data.quizResults]
  );

  // ---- Actions ----
  const update = (fn) => setData((d) => fn(d));

  const pushNotification = (d, n) => ({
    ...d,
    notifications: [{ id: uid('n'), read: false, createdAt: Date.now(), ...n }, ...d.notifications],
  });

  // Move waitlisted players into free spots, oldest first (pure function on the data object).
  const promoteWaitlist = (d, eventId) => {
    const ev = d.events.find((e) => e.id === eventId);
    if (!ev || ev.status === 'deleted' || isPast(ev)) return d;
    let next = d;
    const taken = () => (ev.baseRegistered || 0) + next.bookings.filter((b) => b.eventId === eventId && ['pending', 'confirmed', 'completed'].includes(b.status)).length;
    const queue = next.bookings.filter((b) => b.eventId === eventId && b.status === 'waitlisted').sort((a, b) => a.createdAt - b.createdAt);
    for (const w of queue) {
      if (taken() >= ev.capacity) break;
      next = {
        ...next,
        bookings: next.bookings.map((x) => (x.id === w.id
          ? { ...x, status: 'pending', paymentStatus: ev.price > 0 ? 'paid' : 'free', promotedAt: Date.now(), updatedAt: Date.now() }
          : x)),
      };
      if (w.playerId === DEMO_PLAYER_ID) next = pushNotification(next, { audience: 'player', type: 'promoted', eventId, bookingId: w.id });
      if (ev.organizerId === DEMO_ORGANIZER_ID) next = pushNotification(next, { audience: 'organizer', type: 'promotedOrg', eventId, bookingId: w.id, playerId: w.playerId });
    }
    return next;
  };

  const createBooking = useCallback((eventId, { waitlist = false } = {}) => {
    const id = uid('b');
    update((d) => {
      const ev = d.events.find((e) => e.id === eventId);
      const booking = {
        id, eventId, playerId: DEMO_PLAYER_ID,
        status: waitlist ? 'waitlisted' : 'pending',
        paymentStatus: waitlist ? 'notCharged' : ev.price > 0 ? 'paid' : 'free',
        playerLevel: d.quizResults[ev.sport]?.level || 'beginner',
        amount: ev.price, createdAt: Date.now(), updatedAt: Date.now(),
      };
      let next = { ...d, bookings: [booking, ...d.bookings] };
      next = pushNotification(next, { audience: 'player', type: waitlist ? 'waitlistJoined' : 'bookingConfirmed', eventId, bookingId: id });
      if (ev.organizerId === DEMO_ORGANIZER_ID) {
        next = pushNotification(next, { audience: 'organizer', type: waitlist ? 'waitlistJoinedOrg' : 'newRequest', eventId, bookingId: id, playerId: DEMO_PLAYER_ID });
      }
      return next;
    });
    return id;
  }, []);

  const cancelBooking = useCallback((bookingId) => {
    update((d) => {
      const b = d.bookings.find((x) => x.id === bookingId);
      if (!b) return d;
      let next = {
        ...d,
        bookings: d.bookings.map((x) => x.id === bookingId
          ? { ...x, status: 'cancelled', paymentStatus: x.paymentStatus === 'paid' ? 'refunded' : x.paymentStatus, updatedAt: Date.now() }
          : x),
      };
      const ev = d.events.find((e) => e.id === b.eventId);
      if (ev?.organizerId === DEMO_ORGANIZER_ID && b.status !== 'waitlisted') {
        next = pushNotification(next, { audience: 'organizer', type: 'playerCancelled', eventId: b.eventId, bookingId, playerId: b.playerId });
      }
      return promoteWaitlist(next, b.eventId);
    });
  }, []);

  const respondToRequest = useCallback((bookingId, accept) => {
    update((d) => {
      const b = d.bookings.find((x) => x.id === bookingId);
      if (!b || b.status !== 'pending') return d;
      let next = {
        ...d,
        bookings: d.bookings.map((x) => x.id === bookingId
          ? {
            ...x,
            status: accept ? 'confirmed' : 'rejected',
            paymentStatus: !accept && x.paymentStatus === 'paid' ? 'refunded' : x.paymentStatus,
            updatedAt: Date.now(),
          }
          : x),
      };
      // Notify the player (only the demo player's inbox exists in this MVP).
      if (b.playerId === DEMO_PLAYER_ID) {
        next = pushNotification(next, { audience: 'player', type: accept ? 'accepted' : 'rejected', eventId: b.eventId, bookingId });
      }
      return accept ? next : promoteWaitlist(next, b.eventId);
    });
  }, []);

  // Create or edit an event. `repeatWeeks` > 1 creates a weekly series (same day & time each week).
  const saveEvent = useCallback((values, existingId, { repeatWeeks = 1 } = {}) => {
    const id = existingId || uid('e');
    update((d) => {
      if (existingId) {
        let next = { ...d, events: d.events.map((e) => (e.id === existingId ? { ...e, ...values, updatedAt: Date.now() } : e)) };
        const affected = d.bookings.some((b) => b.eventId === existingId && b.playerId === DEMO_PLAYER_ID && (b.status === 'pending' || b.status === 'confirmed'));
        if (affected) next = pushNotification(next, { audience: 'player', type: 'eventUpdated', eventId: existingId });
        return promoteWaitlist(next, existingId); // capacity may have increased
      }
      const weeks = Math.max(1, Math.min(12, Number(repeatWeeks) || 1));
      const seriesId = weeks > 1 ? uid('s') : undefined;
      const created = Array.from({ length: weeks }, (_, i) => ({
        id: i === 0 ? id : uid('e'),
        ...values,
        date: i === 0 ? values.date : addDays(7 * i, new Date(`${values.date}T12:00:00`)),
        seriesId, seriesIndex: weeks > 1 ? i + 1 : undefined, seriesTotal: weeks > 1 ? weeks : undefined,
        organizerId: DEMO_ORGANIZER_ID, baseRegistered: 0, status: 'active', featured: false, createdAt: Date.now(),
      }));
      return { ...d, events: [...created, ...d.events] };
    });
    return id;
  }, []);

  const deleteEvent = useCallback((eventId) => {
    update((d) => {
      const ev = d.events.find((e) => e.id === eventId);
      if (!ev) return d;
      const hadPlayerBooking = d.bookings.some((b) => b.eventId === eventId && b.playerId === DEMO_PLAYER_ID && ['pending', 'confirmed', 'waitlisted'].includes(b.status));
      // Keep a snapshot so cancelled bookings can still display the event name.
      let next = {
        ...d,
        events: d.events.map((e) => (e.id === eventId ? { ...e, status: 'deleted' } : e)),
        bookings: d.bookings.map((b) => (b.eventId === eventId && ['pending', 'confirmed', 'waitlisted'].includes(b.status)
          ? { ...b, status: 'cancelled', paymentStatus: b.paymentStatus === 'paid' ? 'refunded' : b.paymentStatus, updatedAt: Date.now() }
          : b)),
      };
      if (hadPlayerBooking) next = pushNotification(next, { audience: 'player', type: 'eventCancelled', eventId });
      return next;
    });
  }, []);

  // Player review after a completed activity (organizer + venue, 1–5 stars).
  const rateBooking = useCallback((bookingId, review) => {
    update((d) => {
      const b = d.bookings.find((x) => x.id === bookingId);
      if (!b) return d;
      let next = { ...d, bookings: d.bookings.map((x) => (x.id === bookingId ? { ...x, review: { ...review, at: Date.now() } } : x)) };
      const ev = d.events.find((e) => e.id === b.eventId);
      if (ev?.organizerId === DEMO_ORGANIZER_ID) {
        next = pushNotification(next, { audience: 'organizer', type: 'newReview', eventId: b.eventId, bookingId, playerId: b.playerId, stars: review.organizer });
      }
      return next;
    });
  }, []);

  // Organizer marks a participant as attended / no-show (null clears it).
  const setAttendance = useCallback((bookingId, attendance) => {
    update((d) => ({ ...d, bookings: d.bookings.map((x) => (x.id === bookingId ? { ...x, attendance } : x)) }));
  }, []);

  const saveQuizResult = useCallback((sport, score) => {
    const level = levelFromScore(score);
    update((d) => ({ ...d, quizResults: { ...d.quizResults, [sport]: { score, level, takenAt: Date.now() } } }));
    return level;
  }, []);

  const updateProfile = useCallback((patch) => {
    update((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  }, []);

  const markNotificationRead = useCallback((id) => {
    update((d) => ({ ...d, notifications: d.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
  }, []);

  const markAllRead = useCallback((audience) => {
    update((d) => ({ ...d, notifications: d.notifications.map((n) => (n.audience === audience ? { ...n, read: true } : n)) }));
  }, []);

  const resetDemoData = useCallback(() => setData(buildSeedData()), []);

  // Render a notification's text in the current language.
  const renderNotification = useCallback(
    (n) => {
      const ev = n.eventId ? data.events.find((e) => e.id === n.eventId) : null;
      const params = {
        event: ev ? tx(ev.title) : '',
        player: n.playerId ? playerName(n.playerId) : '',
        date: ev ? formatDate(ev.date, lang) : '',
        time: ev ? formatTime(ev.time, lang) : '',
        stars: n.stars ?? '',
      };
      return {
        title: t(`notifications.types.${n.type}.title`, params),
        body: t(`notifications.types.${n.type}.body`, params),
      };
    },
    [data.events, lang, playerName, t, tx]
  );

  const value = useMemo(
    () => ({
      lang, setLang, theme, setTheme, role, setRole,
      t, tx, formatPrice, dir: lang === 'ar' ? 'rtl' : 'ltr',
      data,
      events: data.events.filter((e) => e.status !== 'deleted'),
      getEvent, getLocation, getOrganizer, registeredCount, seatsLeft, playerName, playerLevelFor, activeBookingsFor,
      findConflict, waitlistFor, organizerRating, venueRating, rateBooking, setAttendance,
      createBooking, cancelBooking, respondToRequest, saveEvent, deleteEvent, saveQuizResult, updateProfile,
      markNotificationRead, markAllRead, resetDemoData, renderNotification,
      toast, showToast,
    }),
    [lang, setLang, theme, setTheme, role, setRole, t, tx, formatPrice, data, getEvent, getLocation, getOrganizer,
      registeredCount, seatsLeft, playerName, playerLevelFor, activeBookingsFor, findConflict, waitlistFor, organizerRating,
      venueRating, rateBooking, setAttendance, createBooking, cancelBooking,
      respondToRequest, saveEvent, deleteEvent, saveQuizResult, updateProfile, markNotificationRead, markAllRead,
      resetDemoData, renderNotification, toast, showToast]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

// Demo seed data. Everything is stored in localStorage under one key.
// The shape mirrors what a backend API would return so it can be swapped later.
import { buildSeedEvents } from './events.js';
import { DEMO_PLAYER_ID } from './sports.js';

export const DATA_VERSION = 3;

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

// Other demo players who send requests to the demo organizer.
export const DEMO_PLAYERS = {
  p2: { name: { en: 'Sara Al-Ghamdi', ar: 'سارة الغامدي' } },
  p3: { name: { en: 'Lama Hassan', ar: 'لمى حسن' } },
  p4: { name: { en: 'Noura Al-Harbi', ar: 'نورة الحربي' } },
  p5: { name: { en: 'Joud Bakr', ar: 'جود بكر' } },
  p6: { name: { en: 'Dana Al-Zahrani', ar: 'دانة الزهراني' } },
  p7: { name: { en: 'Rahaf Al-Otaibi', ar: 'رهف العتيبي' } },
  p8: { name: { en: 'Maha Al-Qahtani', ar: 'مها القحطاني' } },
};

export function buildSeedData() {
  const now = Date.now();
  const events = buildSeedEvents().map((e) => ({ ...e, createdAt: now - 10 * DAY }));
  const priceOf = (id) => events.find((e) => e.id === id)?.price ?? 0;

  const booking = (id, eventId, playerId, status, paymentStatus, playerLevel, ago) => ({
    id, eventId, playerId, status, paymentStatus, playerLevel,
    amount: priceOf(eventId), createdAt: now - ago, updatedAt: now - ago,
  });

  const bookings = [
    // Current demo player
    booking('b1', 'e3', DEMO_PLAYER_ID, 'confirmed', 'paid', 'beginner', 2 * DAY),
    booking('b2', 'e11', DEMO_PLAYER_ID, 'completed', 'paid', 'beginner', 9 * DAY),
    booking('b3', 'e7', DEMO_PLAYER_ID, 'cancelled', 'refunded', 'beginner', 4 * DAY),
    // Requests for the demo organizer's events
    booking('b4', 'e1', 'p2', 'pending', 'paid', 'beginner', 3 * HOUR),
    booking('b5', 'e1', 'p3', 'confirmed', 'paid', 'beginner', 1 * DAY),
    booking('b6', 'e2', 'p4', 'pending', 'paid', 'intermediate', 6 * HOUR),
    booking('b7', 'e2', 'p5', 'confirmed', 'paid', 'advanced', 2 * DAY),
    booking('b8', 'e6', 'p6', 'pending', 'paid', 'beginner', 50 * 60 * 1000),
    booking('b9', 'e9', 'p7', 'rejected', 'refunded', 'beginner', 3 * DAY),
    booking('b10', 'e4', 'p8', 'confirmed', 'paid', 'intermediate', 1.5 * DAY),
    booking('b11', 'e11', 'p3', 'completed', 'paid', 'beginner', 9 * DAY),
    booking('b12', 'e6', 'p2', 'confirmed', 'paid', 'beginner', 20 * HOUR),
    booking('b13', 'e6', 'p4', 'confirmed', 'paid', 'intermediate', 18 * HOUR),
    booking('b14', 'e11', 'p5', 'completed', 'paid', 'advanced', 9 * DAY),
  ];

  const notif = (id, audience, type, extra, ago, read = false) => ({
    id, audience, type, read, createdAt: now - ago, ...extra,
  });

  const notifications = [
    notif('n1', 'player', 'reminder', { eventId: 'e3', bookingId: 'b1' }, 30 * 60 * 1000),
    notif('n2', 'player', 'accepted', { eventId: 'e3', bookingId: 'b1' }, 1.8 * DAY),
    notif('n3', 'player', 'bookingConfirmed', { eventId: 'e3', bookingId: 'b1' }, 2 * DAY, true),
    notif('n4', 'player', 'eventUpdated', { eventId: 'e10' }, 3 * DAY),
    notif('n5', 'player', 'welcome', {}, 10 * DAY, true),
    notif('n6', 'organizer', 'newRequest', { eventId: 'e6', bookingId: 'b8', playerId: 'p6' }, 50 * 60 * 1000),
    notif('n7', 'organizer', 'newRequest', { eventId: 'e1', bookingId: 'b4', playerId: 'p2' }, 3 * HOUR),
    notif('n8', 'organizer', 'newRequest', { eventId: 'e2', bookingId: 'b6', playerId: 'p4' }, 6 * HOUR),
    notif('n9', 'organizer', 'orgReminder', { eventId: 'e1' }, 1 * DAY, true),
  ];

  // Past reviews from other players (feed organizer & venue ratings).
  bookings.find((b) => b.id === 'b14').review = { organizer: 5, venue: 4, comment: { en: 'Loved the vibe and the coach!', ar: 'الأجواء حلوة والمدربة رهيبة!' }, at: now - 8 * DAY };
  bookings.find((b) => b.id === 'b11').attendance = 'attended';

  return {
    version: DATA_VERSION,
    events,
    bookings,
    notifications,
    profile: {
      id: DEMO_PLAYER_ID,
      name: { en: 'Reem', ar: 'ريم' },
      preferredSports: ['padel', 'tennis'],
      homeArea: 'rawdah',
    },
    quizResults: {
      tennis: { score: 7, level: 'beginner', takenAt: now - 5 * DAY },
    },
  };
}

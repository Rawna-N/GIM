// Sports supported by GIM. Labels live in translations (sports.<id>).
// `icon` is the lucide-react icon name used by <SportIcon />.
export const SPORTS = [
  { id: 'padel', icon: 'TableTennis', image: '/assets/images/padel1.jpg' },
  { id: 'tennis', icon: 'TennisBall', image: '/assets/images/tennis3.jpg' },
  { id: 'running', icon: 'Footprints', image: '/assets/images/running.jpg' },
  { id: 'volleyball', icon: 'Volleyball', image: '/assets/images/volleyball.jpg' },
];

export const SPORT_IDS = SPORTS.map((s) => s.id);

export const LEVELS = ['beginner', 'intermediate', 'advanced', 'all'];

// Uploaded photos available to organizers when creating an event.
export const IMAGE_LIBRARY = [
  { id: 'padel1', src: '/assets/images/padel1.jpg', sport: 'padel' },
  { id: 'padel2', src: '/assets/images/padel2.jpg', sport: 'padel' },
  { id: 'tennis1', src: '/assets/images/tennis1.jpg', sport: 'tennis' },
  { id: 'tennis3', src: '/assets/images/tennis3.jpg', sport: 'tennis' },
  { id: 'running', src: '/assets/images/running.jpg', sport: 'running' },
  { id: 'volleyball', src: '/assets/images/volleyball.jpg', sport: 'volleyball' },
];

// Jeddah venues (fictional venue names in real Jeddah districts).
export const LOCATIONS = [
  { id: 'shati', lat: 21.585, lng: 39.108, name: { en: 'Al Shati Padel Arena', ar: 'ساحة الشاطئ للبادل' }, district: { en: 'Al Shati', ar: 'حي الشاطئ' } },
  { id: 'hamra', lat: 21.522, lng: 39.163, name: { en: 'Al Hamra Padel Club', ar: 'نادي الحمراء للبادل' }, district: { en: 'Al Hamra', ar: 'حي الحمراء' } },
  { id: 'rawdah', lat: 21.565, lng: 39.155, name: { en: 'Al Rawdah Tennis Courts', ar: 'ملاعب الروضة للتنس' }, district: { en: 'Al Rawdah', ar: 'حي الروضة' } },
  { id: 'corniche', lat: 21.53, lng: 39.126, name: { en: 'Jeddah Waterfront', ar: 'الواجهة البحرية بجدة' }, district: { en: 'Corniche', ar: 'الكورنيش' } },
  { id: 'obhur', lat: 21.735, lng: 39.098, name: { en: 'Obhur Beach Courts', ar: 'ملاعب شاطئ أبحر' }, district: { en: 'North Obhur', ar: 'أبحر الشمالية' } },
  { id: 'zahra', lat: 21.6, lng: 39.135, name: { en: 'Al Zahra Sports Hall', ar: 'صالة الزهراء الرياضية' }, district: { en: 'Al Zahra', ar: 'حي الزهراء' } },
  { id: 'majid', lat: 21.585, lng: 39.205, name: { en: 'Prince Majid Park', ar: 'حديقة الأمير ماجد' }, district: { en: 'Al Safa', ar: 'حي الصفا' } },
];

export const ORGANIZERS = {
  org1: { id: 'org1', name: { en: 'GIM Sports Club', ar: 'نادي جيم الرياضي' }, contact: { en: 'Hala', ar: 'هالة' }, rating: 4.9 },
  org2: { id: 'org2', name: { en: 'Waves Running Club', ar: 'نادي أمواج للجري' }, contact: { en: 'Ghada', ar: 'غادة' }, rating: 4.8 },
  org3: { id: 'org3', name: { en: 'Serve & Smash Academy', ar: 'أكاديمية سيرف آند سماش' }, contact: { en: 'Amal', ar: 'أمل' }, rating: 4.7 },
};

// The organizer account used by the demo "Organizer" role.
export const DEMO_ORGANIZER_ID = 'org1';
export const DEMO_PLAYER_ID = 'p1';

// Player home areas (used by "near me" in the AI assistant). Coordinates are approximate.
export const HOME_AREAS = [
  { id: 'rawdah', name: { en: 'Al Rawdah', ar: 'حي الروضة' }, lat: 21.565, lng: 39.155 },
  { id: 'shati', name: { en: 'Al Shati', ar: 'حي الشاطئ' }, lat: 21.585, lng: 39.108 },
  { id: 'hamra', name: { en: 'Al Hamra', ar: 'حي الحمراء' }, lat: 21.522, lng: 39.163 },
  { id: 'zahra', name: { en: 'Al Zahra', ar: 'حي الزهراء' }, lat: 21.600, lng: 39.135 },
  { id: 'safa', name: { en: 'Al Safa', ar: 'حي الصفا' }, lat: 21.585, lng: 39.205 },
  { id: 'obhur', name: { en: 'Obhur', ar: 'أبحر' }, lat: 21.735, lng: 39.098 },
];

const LEVEL_RANK = { beginner: 1, intermediate: 2, advanced: 3 };
// How an event's required level compares with the player's assessed level.
// 'match' | 'harder' (event above her level) | 'easier' (below) | 'unknown' (no quiz yet)
export function levelFit(eventLevel, playerLevel) {
  if (eventLevel === 'all') return 'match';
  if (!playerLevel) return 'unknown';
  const d = LEVEL_RANK[eventLevel] - LEVEL_RANK[playerLevel];
  return d === 0 ? 'match' : d > 0 ? 'harder' : 'easier';
}

export function distanceKm(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const R = 6371, toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

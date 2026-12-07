// Seed events. Dates are generated relative to the first time the app loads,
// so the demo always has upcoming activities.
import { addDays } from '../utils/date.js';

const base = (offset, time) => ({ date: addDays(offset), time });
// Days until the next Thursday (1–7), so the assistant demo ("padel on Thursday evening") always has a match.
const nextThursday = () => ((4 - new Date().getDay() + 7) % 7) || 7;

export function buildSeedEvents() {
  return [
    {
      id: 'e1', sport: 'padel', image: '/assets/images/padel1.jpg', locationId: 'shati', organizerId: 'org1',
      title: { en: 'Padel Beginners Clinic', ar: 'كلاس البادل للمبتدئات' },
      description: {
        en: 'Your first step into padel. A certified female coach covers grip, basic strokes, wall play and court positioning in a relaxed, ladies-only session. Rackets and balls provided.',
        ar: 'خطوتك الأولى في البادل! مدربة معتمدة تعلّمك طريقة مسك المضرب والضربات الأساسية واللعب على الجدار والتمركز في الملعب، في جلسة نسائية مريحة. المضارب والكرات متوفرة.',
      },
      ...base(2, '19:00'), duration: 90, price: 120, capacity: 8, level: 'beginner', baseRegistered: 0, status: 'active', featured: true,
    },
    {
      id: 'e2', sport: 'padel', image: '/assets/images/padel2.jpg', locationId: 'hamra', organizerId: 'org1',
      title: { en: "Women's Padel Social Night", ar: 'أمسية البادل الاجتماعية' },
      description: {
        en: 'Rotating doubles under the lights. Meet new players, play short matches with different partners and finish with refreshments by the court.',
        ar: 'مباريات زوجية بالتناوب تحت الأضواء. تعرّفي على لاعبات جدد، والعبي مباريات قصيرة مع شريكات مختلفات، واختمي الأمسية بمشروبات خفيفة بجانب الملعب.',
      },
      ...base(4, '20:00'), duration: 120, price: 150, capacity: 12, level: 'intermediate', baseRegistered: 0, status: 'active', featured: true,
    },
    {
      id: 'e3', sport: 'tennis', image: '/assets/images/tennis1.jpg', locationId: 'rawdah', organizerId: 'org3',
      title: { en: 'Tennis Fundamentals', ar: 'أساسيات التنس' },
      description: {
        en: 'Learn forehand, backhand and serve technique with simple drills. Small group of six so you get plenty of coach time.',
        ar: 'تعلّمي الضربة الأمامية والخلفية والإرسال من خلال تمارين بسيطة. مجموعة صغيرة من ٦ لاعبات عشان تاخذين وقت كافي مع المدربة.',
      },
      ...base(3, '18:00'), duration: 60, price: 100, capacity: 6, level: 'beginner', baseRegistered: 3, status: 'active', featured: false,
    },
    {
      id: 'e4', sport: 'tennis', image: '/assets/images/tennis3.jpg', locationId: 'rawdah', organizerId: 'org1',
      title: { en: 'Weekend Tennis Doubles', ar: 'زوجي التنس في الويكند' },
      description: {
        en: 'Morning doubles matches for players who can rally consistently. Partners are matched by level; scores are kept for fun.',
        ar: 'مباريات زوجي صباحية للاعبات القادرات على تبادل الكرات بثبات. نوزّع الشريكات حسب المستوى، والنتائج للمتعة فقط.',
      },
      ...base(6, '08:00'), duration: 120, price: 90, capacity: 8, level: 'intermediate', baseRegistered: 0, status: 'active', featured: true,
    },
    {
      id: 'e5', sport: 'running', image: '/assets/images/running.jpg', locationId: 'corniche', organizerId: 'org2',
      title: { en: 'Corniche Sunrise Run 5K', ar: 'جري الشروق ٥ كم على الكورنيش' },
      description: {
        en: 'An easy-paced 5K along the Jeddah Waterfront at sunrise, with pace groups for every level and a stretching session at the finish.',
        ar: 'جري ٥ كم بوتيرة مريحة على الواجهة البحرية وقت الشروق، مع مجموعات سرعة لكل المستويات وجلسة إطالة في النهاية.',
      },
      ...base(5, '06:00'), duration: 60, price: 0, capacity: 40, level: 'all', baseRegistered: 22, status: 'active', featured: true,
    },
    {
      id: 'e6', sport: 'volleyball', image: '/assets/images/volleyball.jpg', locationId: 'obhur', organizerId: 'org1',
      title: { en: 'Beach Volleyball Fun Day', ar: 'يوم الكرة الطائرة الشاطئية' },
      description: {
        en: 'Sand, sea breeze and friendly games. We cover the basics of passing and serving, then play mini-tournaments in teams of four.',
        ar: 'رمل ونسيم بحر ومباريات ودية. نبدأ بأساسيات التمرير والإرسال، وبعدها بطولات مصغّرة بفرق من أربع لاعبات.',
      },
      ...base(7, '16:30'), duration: 120, price: 60, capacity: 3, level: 'beginner', baseRegistered: 0, status: 'active', featured: false,
    },
    {
      id: 'e7', sport: 'padel', image: '/assets/images/padel1.jpg', locationId: 'shati', organizerId: 'org3',
      title: { en: 'Advanced Padel Match Play', ar: 'مباريات بادل للمتقدمات' },
      description: {
        en: 'Competitive match play for confident players: bandeja, vibora and transition drills followed by timed sets.',
        ar: 'مباريات تنافسية للاعبات الواثقات: تمارين البانديخا والفيبورا والانتقال، ثم أشواط بوقت محدد.',
      },
      ...base(9, '21:00'), duration: 90, price: 180, capacity: 4, level: 'advanced', baseRegistered: 2, status: 'active', featured: false,
    },
    {
      id: 'e8', sport: 'running', image: '/assets/images/running.jpg', locationId: 'majid', organizerId: 'org2',
      title: { en: 'Evening Interval Training', ar: 'تمرين الجري المتقطع المسائي' },
      description: {
        en: 'Build speed and stamina with structured intervals around the park loop. Bring water; coaches track your splits.',
        ar: 'طوّري سرعتك وتحمّلك بتمارين متقطعة منظّمة حول مسار الحديقة. أحضري ماءك، والمدربات يسجّلن أوقاتك.',
      },
      ...base(8, '19:30'), duration: 45, price: 40, capacity: 20, level: 'intermediate', baseRegistered: 9, status: 'active', featured: false,
    },
    {
      id: 'e9', sport: 'volleyball', image: '/assets/images/volleyball.jpg', locationId: 'zahra', organizerId: 'org1',
      title: { en: 'Indoor Volleyball League Trial', ar: 'تجربة أداء دوري الطائرة الداخلي' },
      description: {
        en: 'Try out for the GIM indoor league. Skills stations (serve, set, spike) followed by scrimmage games. Team placements announced next day.',
        ar: 'جرّبي الانضمام لدوري جيم الداخلي. محطات مهارات (إرسال، إعداد، ضرب ساحق) ثم مباريات تجريبية، ونعلن توزيع الفرق في اليوم التالي.',
      },
      ...base(10, '20:00'), duration: 90, price: 75, capacity: 12, level: 'intermediate', baseRegistered: 0, status: 'active', featured: false,
    },
    {
      id: 'e10', sport: 'tennis', image: '/assets/images/tennis3.jpg', locationId: 'rawdah', organizerId: 'org3',
      title: { en: 'Tennis Cardio Blast', ar: 'تنس كارديو بلاست' },
      description: {
        en: 'High-energy tennis fitness: footwork ladders, fast feeding drills and music. A great workout for every level.',
        ar: 'لياقة تنس بطاقة عالية: تمارين حركة القدمين، وكرات سريعة، وموسيقى حماسية. تمرين ممتاز لكل المستويات.',
      },
      ...base(12, '19:00'), duration: 60, price: 110, capacity: 10, level: 'all', baseRegistered: 4, status: 'active', featured: false,
    },
    {
      id: 'e12', sport: 'running', image: '/assets/images/running.jpg', locationId: 'corniche', organizerId: 'org2',
      title: { en: 'Sunset Jog on the Corniche', ar: 'جري الغروب على الكورنيش' },
      description: {
        en: 'A relaxed 4K jog along the waterfront as the sun sets, followed by a cool-down walk. Perfect for new runners.',
        ar: 'جري خفيف ٤ كم على الواجهة البحرية وقت الغروب، وبعده مشي للتهدئة. مناسب للي بادئة جديد في الجري.',
      },
      ...base(3, '18:30'), duration: 60, price: 30, capacity: 25, level: 'beginner', baseRegistered: 11, status: 'active', featured: false,
    },
    {
      id: 'e13', sport: 'padel', image: '/assets/images/padel1.jpg', locationId: 'hamra', organizerId: 'org1',
      title: { en: 'Thursday Padel for Beginners', ar: 'بادل الخميس للمبتدئات' },
      description: {
        en: 'An easy-going evening padel session for beginners after Maghrib. Short drills, then friendly doubles games. Rackets available to borrow.',
        ar: 'جلسة بادل خفيفة للمبتدئات بعد المغرب. تمارين قصيرة وبعدها مباريات زوجية ودية. المضارب متوفرة للاستعارة.',
      },
      ...base(nextThursday(), '19:30'), duration: 90, price: 80, capacity: 8, level: 'beginner', baseRegistered: 3, status: 'active', featured: false,
    },
    {
      id: 'e11', sport: 'padel', image: '/assets/images/padel2.jpg', locationId: 'hamra', organizerId: 'org1',
      title: { en: 'Padel Ladies Morning', ar: 'صباحية البادل للسيدات' },
      description: {
        en: 'A relaxed morning of padel games followed by coffee.',
        ar: 'صباحية هادئة من مباريات البادل يتبعها قهوة.',
      },
      ...base(-6, '09:00'), duration: 90, price: 100, capacity: 8, level: 'all', baseRegistered: 0, status: 'active', featured: false,
    },
  ];
}

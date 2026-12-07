// Sport-specific skill quizzes. 5 questions per sport, each answer worth 0–3 points.
// Total score is out of 15:  <9 Beginner · 9–12 Intermediate · 13–15 Advanced.

export const QUIZZES = {
  padel: [
    {
      q: { en: 'How long have you been playing padel?', ar: 'من متى وأنتِ تلعبين بادل؟' },
      a: [
        { en: "I haven't played yet", ar: 'ما لعبت للحين', p: 0 },
        { en: 'Less than 6 months', ar: 'أقل من ٦ أشهر', p: 1 },
        { en: '6 months to 2 years', ar: 'من ٦ أشهر إلى سنتين', p: 2 },
        { en: 'More than 2 years', ar: 'أكثر من سنتين', p: 3 },
      ],
    },
    {
      q: { en: 'When the ball bounces off the back glass, you usually…', ar: 'لما ترتد الكرة من الزجاج الخلفي، عادةً…' },
      a: [
        { en: 'Struggle to return it', ar: 'أواجه صعوبة في إرجاعها', p: 1 },
        { en: 'Return it, but not always in control', ar: 'أرجعها لكن مو دايمًا بتحكم', p: 2 },
        { en: 'Read the bounce and play it with confidence', ar: 'أقرأ الارتداد وأردّها بثقة', p: 3 },
      ],
    },
    {
      q: { en: 'Which overhead shots can you play?', ar: 'أي الضربات العلوية تقدرين تلعبينها؟' },
      a: [
        { en: 'None yet', ar: 'ولا وحدة للحين', p: 0 },
        { en: 'A basic smash', ar: 'سماش بسيط', p: 1 },
        { en: 'Bandeja', ar: 'البانديخا', p: 2 },
        { en: 'Bandeja, vibora and smash por 3', ar: 'البانديخا والفيبورا وسماش بور تريس', p: 3 },
      ],
    },
    {
      q: { en: 'How well do you move with your partner at the net?', ar: 'كيف تتحركين مع شريكتك عند الشبكة؟' },
      a: [
        { en: "I'm not sure where to stand", ar: 'ما أعرف وين أوقف بالضبط', p: 1 },
        { en: 'I follow my partner most of the time', ar: 'أتحرك مع شريكتي أغلب الوقت', p: 2 },
        { en: 'We move together and cover the middle well', ar: 'نتحرك سوا ونغطي المنتصف بشكل ممتاز', p: 3 },
      ],
    },
    {
      q: { en: 'How often do you play matches?', ar: 'كم مرة تلعبين مباريات؟' },
      a: [
        { en: 'Rarely or never', ar: 'نادرًا أو أبدًا', p: 1 },
        { en: 'A few times a month', ar: 'كم مرة في الشهر', p: 2 },
        { en: 'Weekly, including tournaments', ar: 'أسبوعيًا، وأشارك في بطولات', p: 3 },
      ],
    },
  ],
  tennis: [
    {
      q: { en: 'How consistent is your rally from the baseline?', ar: 'قد إيش تبادلك للكرات من خط النهاية ثابت؟' },
      a: [
        { en: 'I can hit a few balls back', ar: 'أقدر أرجع كم كرة', p: 1 },
        { en: 'I can rally 5–10 shots', ar: 'أتبادل من ٥ إلى ١٠ ضربات', p: 2 },
        { en: 'Long rallies with direction and depth', ar: 'تبادلات طويلة مع تحكم بالاتجاه والعمق', p: 3 },
      ],
    },
    {
      q: { en: 'Which best describes your serve?', ar: 'إيش أفضل وصف لإرسالك؟' },
      a: [
        { en: "I'm still learning to serve", ar: 'لسا أتعلم الإرسال', p: 0 },
        { en: 'I get it in, but it is slow', ar: 'يدخل الملعب لكنه بطيء', p: 1 },
        { en: 'A reliable first serve', ar: 'إرسال أول ثابت ويُعتمد عليه', p: 2 },
        { en: 'I can add spin and placement', ar: 'أضيف دوران وأتحكم بالمكان', p: 3 },
      ],
    },
    {
      q: { en: 'How comfortable is your backhand?', ar: 'قد إيش مرتاحة مع الضربة الخلفية؟' },
      a: [
        { en: 'I avoid it when I can', ar: 'أتجنبها قدر الإمكان', p: 1 },
        { en: 'Fine when the ball comes to me', ar: 'زينة لما تجيني الكرة مباشرة', p: 2 },
        { en: 'I can attack with it', ar: 'أقدر أهاجم فيها', p: 3 },
      ],
    },
    {
      q: { en: 'Do you play volleys at the net?', ar: 'هل تلعبين ضربات طائرة عند الشبكة؟' },
      a: [
        { en: 'Not yet', ar: 'للحين لا', p: 0 },
        { en: 'Sometimes, mostly in drills', ar: 'أحيانًا، غالبًا في التمارين', p: 1 },
        { en: 'Yes, in doubles matches', ar: 'إيه، في مباريات الزوجي', p: 2 },
        { en: 'Yes, I finish points at the net', ar: 'إيه، وأنهي النقاط عند الشبكة', p: 3 },
      ],
    },
    {
      q: { en: 'Can you keep score and play a full set?', ar: 'تقدرين تحسبين النقاط وتلعبين شوط كامل؟' },
      a: [
        { en: "I don't know the scoring yet", ar: 'ما أعرف طريقة الحساب للحين', p: 1 },
        { en: 'Yes, in friendly games', ar: 'إيه، في المباريات الودية', p: 2 },
        { en: 'Yes, I play competitive sets', ar: 'إيه، وألعب أشواط تنافسية', p: 3 },
      ],
    },
  ],
  running: [
    {
      q: { en: 'How far can you run without stopping?', ar: 'كم مسافة تقدرين تجرين بدون توقف؟' },
      a: [
        { en: 'Less than 2 km', ar: 'أقل من ٢ كم', p: 1 },
        { en: '2–5 km', ar: 'من ٢ إلى ٥ كم', p: 2 },
        { en: 'More than 5 km', ar: 'أكثر من ٥ كم', p: 3 },
      ],
    },
    {
      q: { en: 'How many times a week do you run?', ar: 'كم مرة تجرين في الأسبوع؟' },
      a: [
        { en: "I don't run regularly", ar: 'ما أجري بانتظام', p: 0 },
        { en: 'Once a week', ar: 'مرة في الأسبوع', p: 1 },
        { en: '2–3 times a week', ar: 'من ٢ إلى ٣ مرات', p: 2 },
        { en: '4 or more times a week', ar: '٤ مرات أو أكثر', p: 3 },
      ],
    },
    {
      q: { en: 'What is your usual 5K time?', ar: 'كم وقتك المعتاد في ٥ كم؟' },
      a: [
        { en: "Over 40 minutes / I haven't run 5K", ar: 'أكثر من ٤٠ دقيقة / ما جربت ٥ كم', p: 1 },
        { en: '30–40 minutes', ar: 'من ٣٠ إلى ٤٠ دقيقة', p: 2 },
        { en: 'Under 30 minutes', ar: 'أقل من ٣٠ دقيقة', p: 3 },
      ],
    },
    {
      q: { en: 'Have you done structured training (intervals, tempo runs)?', ar: 'جربتِ تمارين منظمة (متقطع، جري بوتيرة ثابتة)؟' },
      a: [
        { en: 'No, I just run', ar: 'لا، أجري وبس', p: 1 },
        { en: 'Occasionally', ar: 'أحيانًا', p: 2 },
        { en: 'Yes, I follow a training plan', ar: 'إيه، أتبع خطة تدريب', p: 3 },
      ],
    },
    {
      q: { en: 'Have you taken part in a race?', ar: 'شاركتِ في سباق قبل؟' },
      a: [
        { en: 'Never', ar: 'أبدًا', p: 0 },
        { en: 'A fun run', ar: 'جري ترفيهي', p: 1 },
        { en: 'A 10K', ar: 'سباق ١٠ كم', p: 2 },
        { en: 'A half or full marathon', ar: 'نصف ماراثون أو ماراثون كامل', p: 3 },
      ],
    },
  ],
  volleyball: [
    {
      q: { en: 'How would you describe your serve?', ar: 'كيف تصفين إرسالك؟' },
      a: [
        { en: 'It rarely gets over the net', ar: 'نادرًا يعدّي الشبكة', p: 1 },
        { en: 'Reliable underhand serve', ar: 'إرسال من أسفل ثابت', p: 2 },
        { en: 'Overhand or jump serve', ar: 'إرسال من أعلى أو إرسال بالقفز', p: 3 },
      ],
    },
    {
      q: { en: 'When receiving a serve, you…', ar: 'لما تستقبلين الإرسال…' },
      a: [
        { en: 'Often miss or shank it', ar: 'غالبًا تفوتني أو تطلع الكرة بعيد', p: 1 },
        { en: 'Usually get it up', ar: 'غالبًا أرفعها', p: 2 },
        { en: 'Pass it accurately to the setter', ar: 'أمررها بدقة للمعدّة', p: 3 },
      ],
    },
    {
      q: { en: 'Can you set the ball with your fingertips?', ar: 'تقدرين تعدّين الكرة بأطراف أصابعك؟' },
      a: [
        { en: "I haven't learned setting", ar: 'ما تعلمت الإعداد', p: 0 },
        { en: 'Sometimes, but it is inconsistent', ar: 'أحيانًا لكن مو ثابت', p: 1 },
        { en: 'Yes, to a fixed spot', ar: 'إيه، لمكان محدد', p: 2 },
        { en: 'Yes, I can set different tempos', ar: 'إيه، وأعدّ بسرعات مختلفة', p: 3 },
      ],
    },
    {
      q: { en: 'Do you know team rotations and positions?', ar: 'تعرفين الدوران ومراكز الفريق؟' },
      a: [
        { en: 'Not really', ar: 'مو مرة', p: 1 },
        { en: 'The basics', ar: 'الأساسيات', p: 2 },
        { en: 'Yes, including specialized roles', ar: 'إيه، ومعها المراكز المتخصصة', p: 3 },
      ],
    },
    {
      q: { en: 'Do you attack (spike) during games?', ar: 'تهاجمين (ضربة ساحقة) أثناء اللعب؟' },
      a: [
        { en: 'Never', ar: 'أبدًا', p: 0 },
        { en: 'I tip the ball over', ar: 'أدحرج الكرة فوق الشبكة', p: 1 },
        { en: 'I spike from a good set', ar: 'أضرب ساحقة من إعداد جيد', p: 2 },
        { en: 'I attack with approach and placement', ar: 'أهاجم باقتراب وتحكم بالمكان', p: 3 },
      ],
    },
  ],
};

export const MAX_SCORE = 15;

export function levelFromScore(score) {
  if (score >= 13) return 'advanced';
  if (score >= 9) return 'intermediate';
  return 'beginner'; // 5–8, and anything below 5
}

// Sport-specific next-step suggestions per level.
export const NEXT_STEPS = {
  padel: {
    beginner: {
      en: ['Join a beginners clinic to learn grip and wall play', 'Practice returning balls off the back glass', 'Play relaxed social games once a week'],
      ar: ['انضمي لكلاس مبتدئات لتتعلمي المسكة واللعب على الجدار', 'تدربي على إرجاع الكرات من الزجاج الخلفي', 'العبي مباريات ودية مرة بالأسبوع'],
    },
    intermediate: {
      en: ['Work on your bandeja to hold the net', 'Practice transitions with a regular partner', 'Join social nights to play varied opponents'],
      ar: ['اشتغلي على البانديخا عشان تحافظين على الشبكة', 'تدربي على الانتقال مع شريكة ثابتة', 'انضمي للأمسيات الاجتماعية لتلعبي ضد مستويات مختلفة'],
    },
    advanced: {
      en: ['Sign up for competitive match play', 'Refine your vibora and smash por 3', 'Consider local tournaments in Jeddah'],
      ar: ['سجّلي في المباريات التنافسية', 'طوّري الفيبورا وسماش بور تريس', 'فكري بالمشاركة في بطولات محلية بجدة'],
    },
  },
  tennis: {
    beginner: {
      en: ['Book a fundamentals session with a coach', 'Practice a simple, consistent serve', 'Learn the scoring system'],
      ar: ['احجزي جلسة أساسيات مع مدربة', 'تدربي على إرسال بسيط وثابت', 'تعلّمي طريقة حساب النقاط'],
    },
    intermediate: {
      en: ['Play doubles to improve net play', 'Add topspin to your groundstrokes', 'Track your first-serve percentage'],
      ar: ['العبي زوجي لتطوير اللعب عند الشبكة', 'أضيفي دوران علوي لضرباتك الأرضية', 'تابعي نسبة نجاح إرسالك الأول'],
    },
    advanced: {
      en: ['Play competitive sets weekly', 'Develop serve-and-volley patterns', 'Join Tennis Cardio for conditioning'],
      ar: ['العبي أشواط تنافسية كل أسبوع', 'طوّري أسلوب الإرسال والتقدم للشبكة', 'انضمي لتنس كارديو لرفع لياقتك'],
    },
  },
  running: {
    beginner: {
      en: ['Start with run–walk intervals', 'Join the Corniche Sunrise Run with a pace group', 'Aim for 2–3 short runs a week'],
      ar: ['ابدئي بالتناوب بين الجري والمشي', 'انضمي لجري الشروق على الكورنيش مع مجموعة سرعة', 'خلي هدفك ٢-٣ جريات قصيرة بالأسبوع'],
    },
    intermediate: {
      en: ['Add one interval session per week', 'Build up to a 10K', 'Include stretching and strength work'],
      ar: ['أضيفي تمرين متقطع مرة بالأسبوع', 'تدرّجي لين توصلين ١٠ كم', 'أضيفي تمارين إطالة وقوة'],
    },
    advanced: {
      en: ['Follow a half-marathon plan', 'Do tempo runs to raise your threshold', 'Help pace newer runners in group runs'],
      ar: ['اتبعي خطة نصف ماراثون', 'سوي جري بوتيرة ثابتة لرفع قدرتك', 'ساعدي اللاعبات الجدد كقائدة سرعة في الجري الجماعي'],
    },
  },
  volleyball: {
    beginner: {
      en: ['Join a beach fun day to learn the basics', 'Practice underhand serves and forearm passes', 'Learn the rotation order'],
      ar: ['انضمي ليوم الطائرة الشاطئية لتتعلمي الأساسيات', 'تدربي على الإرسال من أسفل والاستقبال بالساعدين', 'تعلمي ترتيب الدوران'],
    },
    intermediate: {
      en: ['Work on overhand serving', 'Practice setting to a target', 'Try out for the indoor league'],
      ar: ['اشتغلي على الإرسال من أعلى', 'تدربي على الإعداد لهدف محدد', 'جربي الانضمام للدوري الداخلي'],
    },
    advanced: {
      en: ['Train specialized positions', 'Add jump serves to your game', 'Compete in league matches'],
      ar: ['تدربي على المراكز المتخصصة', 'أضيفي الإرسال بالقفز للعبك', 'شاركي في مباريات الدوري'],
    },
  },
};

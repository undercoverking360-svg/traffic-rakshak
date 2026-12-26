// Complete Seed Data for Traffic Rakshak (Educational Road Safety App - India)

export const UPI_ID = 'ritikgurumzp@axl';
export const ADMIN_DEMO_EMAIL = 'admin@traffic.in';
export const ADMIN_DEMO_PASS = 'Admin@123';

export const DEFAULT_USER_PROFILE = {
  name: 'Ritik Sharma',
  phone: '+91 9876543210',
  email: 'ritik.rakshak@gmail.com',
  state: 'Uttar Pradesh',
  district: 'Mirzapur',
  city: 'Mirzapur City',
  pincode: '231001',
  avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=TrafficRakshak',
};

export const INITIAL_VIDEOS = [
  {
    id: 'vid-1',
    title: 'Golden Rules of Indian Highways (3D Animated)',
    category: 'Latest Updates',
    duration: '06:42',
    views: '48.2K',
    author: 'Traffic Rakshak Academy',
    is3D: true,
    isFeatured: true,
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    thumbnail: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80',
    description: 'Lane discipline, overtaking signals, blind spot awareness, and expressway speed limits explained with 3D road geometry.',
    createdAt: '2026-12-20',
  },
  {
    id: 'vid-2',
    title: 'Zero Blind Spot: Truck & Two-Wheeler Safety',
    category: 'Safety Drills',
    duration: '04:15',
    views: '31.9K',
    author: 'MoRTH Awareness Lab',
    is3D: true,
    isFeatured: false,
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
    description: 'Visual guide showing exact dead-zones around heavy trucks and buses so bike riders stay visible at turns.',
    createdAt: '2026-12-18',
  },
  {
    id: 'vid-3',
    title: 'Night Driving & High-Beam Etiquette in Fog',
    category: 'Weather & Night',
    duration: '05:30',
    views: '22.4K',
    author: 'Highway Patrol India',
    is3D: false,
    isFeatured: false,
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80',
    description: 'Winter fog survival rules, hazard light misuse myths, and low-beam etiquette on single-lane highways.',
    createdAt: '2026-12-15',
  },
  {
    id: 'vid-4',
    title: 'Good Samaritan Law & Golden Hour First Aid',
    category: 'Emergency',
    duration: '07:10',
    views: '65.1K',
    author: 'Traffic Rakshak Medical',
    is3D: true,
    isFeatured: true,
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=900&q=80',
    description: 'How the Supreme Court Good Samaritan Law protects helpers and step-by-step CPR + bleeding control before ambulance arrives.',
    createdAt: '2026-12-12',
  },
  {
    id: 'vid-5',
    title: 'New Motor Vehicles Act Penalty Guide 2026',
    category: 'Rules & Law',
    duration: '08:05',
    views: '89.7K',
    author: 'Legal Drive India',
    is3D: false,
    isFeatured: false,
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80',
    description: 'Updated challan amounts for helmet, seat-belt, red-light jump, drunk driving, and minor driving offenses.',
    createdAt: '2026-12-10',
  },
  {
    id: 'vid-6',
    title: 'Zebra Crossing & School Zone Protocol',
    category: 'Latest Updates',
    duration: '03:50',
    views: '19.3K',
    author: 'Traffic Rakshak Academy',
    is3D: true,
    isFeatured: false,
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
    description: 'Animated breakdown of pedestrian right-of-way, 25 km/h school zone limit, and hand signals.',
    createdAt: '2026-12-08',
  },
];

export const INITIAL_PDF_BOOKS = [
  {
    id: 'pdf-1',
    title: 'Indian Road Safety & Traffic Handbook',
    subtitle: 'Complete Bilingual Learner Guide',
    category: 'Official Guide',
    author: 'Traffic Rakshak Editorial',
    coverColor: 'from-blue-600 to-indigo-900',
    pdfUrl: '',
    totalPages: 5,
    description: 'Read like a physical book! Covers mandatory rules, right-of-way, expressway codes, and defensive driving.',
    pages: [
      {
        chapter: 'Chapter 1',
        title: 'Right of Way & Lane Discipline',
        hindi: 'दाएं-बाएं और लेन अनुशासन के सुनहरे नियम',
        content:
          'Always drive on the left side of the road in India. Keep the extreme right lane clear on highways exclusively for overtaking and emergency vehicles. Use indicators at least 5 seconds before switching lanes or turning.',
        tip: 'Rule of Thumb: Mirror -> Signal -> Shoulder Check -> Manoeuvre (MSPSL).',
      },
      {
        chapter: 'Chapter 2',
        title: 'Safe Following Distance (3-Second Rule)',
        hindi: 'सुरक्षित दूरी: 3-सेकंड का नियम',
        content:
          'Pick a fixed object on the roadside (pole, tree, signboard). When the vehicle ahead passes it, count "one thousand one, one thousand two, one thousand three". If you pass before finishing, you are too close. Double it to 6 seconds in rain or fog.',
        tip: 'Reaction time + braking distance rises exponentially with speed.',
      },
      {
        chapter: 'Chapter 3',
        title: 'Helmet, Seatbelt & Child Restraints',
        hindi: 'हेलमेट, सीटबेल्ट और बच्चों की सुरक्षा',
        content:
          'ISI-marked full-face helmets reduce fatal head injuries by up to 70%. Both rider and pillion must wear a strapped helmet. Rear seatbelts are mandatory on all passenger cars under CMVR rules.',
        tip: 'An unstrapped helmet flies off in the first millisecond of impact.',
      },
      {
        chapter: 'Chapter 4',
        title: 'Night & Monsoon Hazard Management',
        hindi: 'रात और बारिश में सुरक्षित ड्राइविंग',
        content:
          'Switch to low beam when approaching oncoming traffic or following another vehicle within 100 meters. Never drive through flooded underpasses where depth exceeds the center of your wheel hub.',
        tip: 'If your car hydroplanes, ease off the accelerator — never slam the brakes.',
      },
      {
        chapter: 'Chapter 5',
        title: 'Emergency Helplines & Good Samaritan Rights',
        hindi: 'आपातकालीन नंबर एवं नेक नागरिक अधिकार',
        content:
          'National Emergency: 112 | Highway Helpline: 1033 | Ambulance: 108 | Police: 100. Under Section 134A of the Motor Vehicles Act, a Good Samaritan cannot be forced to disclose personal details or pay hospital admission fees.',
        tip: 'One timely call during the Golden Hour saves a family.',
      },
    ],
  },
  {
    id: 'pdf-2',
    title: 'LLR & Permanent DL Exam Masterbook',
    subtitle: 'Question Bank & Practical Test',
    category: 'Exam Prep',
    author: 'Sarathi Study Circle',
    coverColor: 'from-emerald-600 to-teal-900',
    pdfUrl: '',
    totalPages: 4,
    description: 'High-yield notes for Learner License (LLR) computer test and 8-track / H-track driving test.',
    pages: [
      {
        chapter: 'Unit 1',
        title: 'Documents Required While Driving',
        hindi: 'ड्राइविंग के समय अनिवार्य दस्तावेज़',
        content:
          'Keep Driving Licence (DL), Registration Certificate (RC), Valid Motor Insurance, and Pollution Under Control (PUC) certificate. Electronic copies in DigiLocker / mParivahan are legally valid across India.',
        tip: 'Save offline backups in Traffic Rakshak DigiCloud JSON vault too!',
      },
      {
        chapter: 'Unit 2',
        title: 'Traffic Light Sequence & Meanings',
        hindi: 'ट्रैफिक लाइट के रंगों का अर्थ',
        content:
          'RED: Stop completely behind the stop line. AMBER (Steady): Clear the junction safely; do not accelerate to beat the light. Flashing Amber: Proceed with caution. Flashing Red: Complete stop, check, then proceed.',
        tip: 'Left turn is NOT free unless a green left arrow or "Free Left" sign exists.',
      },
      {
        chapter: 'Unit 3',
        title: 'Mandatory Speed Limits (Overview)',
        hindi: 'गति सीमा के सामान्य नियम',
        content:
          'School / Hospital Zones: 25 km/h. City Roads: 40–50 km/h (cars), 40 km/h (two-wheelers). National Highways: 80–100 km/h. Expressways: Up to 120 km/h for M1 cars where posted.',
        tip: 'Always obey local speed-limit boards over general defaults.',
      },
      {
        chapter: 'Unit 4',
        title: 'Practical Track Checklist',
        hindi: 'प्रैक्टिकल ड्राइविंग टेस्ट टिप्स',
        content:
          'Adjust mirrors and seat before starting. Wear seatbelt before turning the ignition. Keep feet off the clutch except during gear shifts and stops. Smooth steering wins the Figure-8 track.',
        tip: 'Don’t forget to release the handbrake completely!',
      },
    ],
  },
  {
    id: 'pdf-3',
    title: 'Motor Vehicles Act Penalties Pocket Book',
    subtitle: 'E-Challan & Legal Rights Reference',
    category: 'Law & Challan',
    author: 'Legal Drive India',
    coverColor: 'from-amber-600 to-orange-900',
    pdfUrl: '',
    totalPages: 3,
    description: 'Updated quick reference for fines, license suspension triggers, and how to contest wrong e-challans.',
    pages: [
      {
        chapter: 'Part A',
        title: 'Common Offenses & Fines',
        hindi: 'प्रमुख नियम उल्लंघन एवं जुर्माना',
        content:
          'No Helmet: ₹1,000 + 3 months DL disqualification. No Seatbelt: ₹1,000. Mobile phone while driving: ₹5,000. Drunk Driving: ₹10,000 / 6 months jail. Driving without Insurance: ₹2,000 (first offense).',
        tip: 'Emergency vehicle blocking attracts a steep ₹10,000 penalty.',
      },
      {
        chapter: 'Part B',
        title: 'Juvenile Driving Liability',
        hindi: 'नाबालिग ड्राइविंग पर कड़ी सजा',
        content:
          'If a minor drives a vehicle and commits an offense, the guardian/owner faces ₹25,000 fine, up to 3 years imprisonment, RC cancellation for 12 months, and the minor cannot get a DL until age 25.',
        tip: 'Never hand keys to an unlicensed teenager.',
      },
      {
        chapter: 'Part C',
        title: 'How to Verify & Pay E-Challan',
        hindi: 'ई-चालान जांच और भुगतान प्रक्रिया',
        content:
          'Only pay challans on the official Parivahan e-Challan portal (echallan.parivahan.gov.in). Never click unknown SMS links or share OTPs with strangers.',
        tip: 'Grievances for wrong challans can be raised online with photo proof.',
      },
    ],
  },
];

export const INITIAL_NOTICES = [
  {
    id: 'not-1',
    type: 'case-study',
    state: 'Uttar Pradesh',
    location: 'Yamuna Expressway, Mathura',
    severity: 'Critical',
    date: '2026-12-19',
    title: 'Case Study: Winter Fog Multi-Vehicle Pileup',
    summary: 'Zero-visibility fog caused a chain collision because vehicles ran hazard lights while moving at 80+ km/h. Animated analysis shows how safe convoy spacing prevents secondary impacts.',
    lesson: 'Keep speed under 40 km/h in dense fog, use low-beam + fog lamps, and pull off the carriageway before switching on hazard blinkers.',
    animationType: 'fog-collision',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    id: 'not-2',
    type: 'case-study',
    state: 'Maharashtra',
    location: 'Mumbai-Pune Expressway',
    severity: 'High',
    date: '2026-12-14',
    title: 'Case Study: Brake Failure on Ghat Descent',
    summary: 'Continuous braking in neutral gear overheated brake pads on a steep slope. Animated breakdown explains engine braking using lower gears.',
    lesson: 'Never coast in neutral downhill. Shift to 2nd/3rd gear so engine braking controls momentum safely.',
    animationType: 'ghat-brake',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    id: 'not-3',
    type: 'awareness',
    state: 'All India',
    location: 'National Road Safety Month',
    severity: 'Info',
    date: '2026-12-22',
    title: 'Free Helmet Awareness & PUC Check Drive',
    summary: 'Across all district RTOs, free eye-checkups and road safety workshops are being conducted for school/college students and commercial drivers.',
    lesson: 'Encourage every family member to wear ISI-certified helmets even for short 1 km rides.',
    animationType: 'helmet-shield',
    videoUrl: '',
  },
  {
    id: 'not-4',
    type: 'case-study',
    state: 'Delhi NCR',
    location: 'Ring Road Intersection',
    severity: 'High',
    date: '2026-12-09',
    title: 'Case Study: T-Bone Collision from Red-Light Jump',
    summary: 'A rider tried beating the last 2 seconds of amber light while cross-traffic launched early. Waiting 3 extra seconds saves lives.',
    lesson: 'Amber means slow down to stop safely — never accelerate to cross.',
    animationType: 'intersection-t',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
];

export const INITIAL_SYMBOLS = [
  { id: 'sym-1', code: 'STOP', category: 'Mandatory', nameEn: 'Stop', nameHi: 'रुकिए', shape: 'octagon', color: '#dc2626', rule: 'Mandatory complete halt behind the stop line before proceeding safely.' },
  { id: 'sym-2', code: 'GIVE_WAY', category: 'Mandatory', nameEn: 'Give Way', nameHi: 'रास्ता दीजिए', shape: 'inv-triangle', color: '#dc2626', rule: 'Slow down and yield right-of-way to traffic on the main road.' },
  { id: 'sym-3', code: 'NO_ENTRY', category: 'Mandatory', nameEn: 'No Entry', nameHi: 'प्रवेश निषेध', shape: 'circle', color: '#dc2626', rule: 'Entry of all vehicles is strictly prohibited beyond this point.' },
  { id: 'sym-4', code: 'NO_UTURN', category: 'Mandatory', nameEn: 'No U-Turn', nameHi: 'यू-टर्न मना है', shape: 'circle', color: '#dc2626', rule: 'Do not reverse direction at this opening or intersection.' },
  { id: 'sym-5', code: 'NO_HORN', category: 'Mandatory', nameEn: 'Horn Prohibited', nameHi: 'हॉर्न बजाना मना है', shape: 'circle', color: '#dc2626', rule: 'Silent zone near hospitals, schools, and courts. Do not honk.' },
  { id: 'sym-6', code: 'SPEED_40', category: 'Mandatory', nameEn: 'Speed Limit 40', nameHi: 'गति सीमा 40', shape: 'circle', color: '#dc2626', rule: 'Maximum permitted speed is 40 km/h under normal road conditions.' },
  { id: 'sym-7', code: 'NO_PARK', category: 'Mandatory', nameEn: 'No Parking', nameHi: 'पार्किंग निषेध', shape: 'circle-blue', color: '#1d4ed8', rule: 'Vehicles must not be parked here. May be towed or fined.' },
  { id: 'sym-8', code: 'SCHOOL', category: 'Cautionary', nameEn: 'School Ahead', nameHi: 'आगे स्कूल है', shape: 'triangle', color: '#dc2626', rule: 'Children may cross unexpectedly. Reduce speed below 25 km/h.' },
  { id: 'sym-9', code: 'PEDESTRIAN', category: 'Cautionary', nameEn: 'Pedestrian Crossing', nameHi: 'पैदल यात्री पथ', shape: 'triangle', color: '#dc2626', rule: 'Slow down and yield to people crossing on zebra stripes.' },
  { id: 'sym-10', code: 'SPEED_BREAKER', category: 'Cautionary', nameEn: 'Speed Breaker', nameHi: 'गति अवरोधक', shape: 'triangle', color: '#dc2626', rule: 'Approach gently in lower gear to avoid losing control.' },
  { id: 'sym-11', code: 'SHARP_LEFT', category: 'Cautionary', nameEn: 'Left Hand Curve', nameHi: 'बायां तीव्र मोड़', shape: 'triangle', color: '#dc2626', rule: 'Sharp curve ahead. Avoid overtaking and reduce speed early.' },
  { id: 'sym-12', code: 'SLIPPERY', category: 'Cautionary', nameEn: 'Slippery Road', nameHi: 'फिसलन भरी सड़क', shape: 'triangle', color: '#dc2626', rule: 'Low traction ahead due to oil, gravel, or water. Brake smoothly.' },
  { id: 'sym-13', code: 'HOSPITAL', category: 'Informatory', nameEn: 'Hospital', nameHi: 'अस्पताल', shape: 'square', color: '#2563eb', rule: 'Nearest hospital or emergency medical facility ahead.' },
  { id: 'sym-14', code: 'PETROL', category: 'Informatory', nameEn: 'Petrol Pump', nameHi: 'पेट्रोल पंप', shape: 'square', color: '#2563eb', rule: 'Fuel station available ahead on the road.' },
  { id: 'sym-15', code: 'PARKING', category: 'Informatory', nameEn: 'Parking Allowed', nameHi: 'पार्किंग स्थान', shape: 'square', color: '#2563eb', rule: 'Authorized vehicle parking area available.' },
  { id: 'sym-16', code: 'FIRST_AID', category: 'Informatory', nameEn: 'First Aid Post', nameHi: 'प्राथमिक चिकित्सा', shape: 'square', color: '#2563eb', rule: 'Basic emergency first aid assistance available nearby.' },
];

export const QUIZ_TOPICS = [
  {
    id: 'topic-1',
    chapter: 'Chapter 1',
    title: 'Traffic Signals & Lane Discipline',
    titleHi: 'ट्रैफिक सिग्नल और लेन अनुशासन',
    questions: [
      {
        q: 'What does a continuous single yellow line in the middle of the road mean?',
        hi: 'सड़क के बीच में लगातार पीली रेखा का क्या अर्थ है?',
        options: ['Overtaking allowed freely', 'No overtaking / Do not cross the line', 'Parking zone', 'Pedestrian crossing'],
        answer: 1,
        explanation: 'A solid yellow line prohibits crossing over into the opposite lane to overtake.',
      },
      {
        q: 'When the traffic signal turns steady Amber (Yellow), what should you do?',
        hi: 'जब ट्रैफिक लाइट पीली (Amber) हो जाए, तो आपको क्या करना चाहिए?',
        options: ['Accelerate fast to cross', 'Stop safely behind the stop line if safe to do so', 'Honk continuously', 'Turn left without looking'],
        answer: 1,
        explanation: 'Steady Amber warns that Red is next — slow down and stop safely behind the line.',
      },
      {
        q: 'On an Indian multi-lane highway, which lane is reserved for overtaking?',
        hi: 'भारतीय मल्टी-लेन हाईवे पर ओवरटेकिंग के लिए कौन सी लेन होती है?',
        options: ['Extreme left lane', 'Extreme right lane', 'Emergency shoulder', 'Middle lane only'],
        answer: 1,
        explanation: 'Drive on the left and keep the extreme right lane clear for overtaking & emergency vehicles.',
      },
    ],
  },
  {
    id: 'topic-2',
    chapter: 'Chapter 2',
    title: 'Speed Limits & Road Signs',
    titleHi: 'गति सीमा और सड़क चिह्न',
    questions: [
      {
        q: 'What is the maximum speed limit inside a School Zone in India?',
        hi: 'भारत में स्कूल ज़ोन में अधिकतम गति सीमा क्या है?',
        options: ['50 km/h', '40 km/h', '25 km/h', '60 km/h'],
        answer: 2,
        explanation: 'Under Indian traffic rules, drivers must slow down to 25 km/h near schools.',
      },
      {
        q: 'Which shape is used for Mandatory / Regulatory traffic signs (except Stop & Give Way)?',
        hi: 'अनिवार्य यातायात चिह्नों (Stop/Give Way छोड़कर) का आकार कैसा होता है?',
        options: ['Triangle', 'Circle', 'Square', 'Star'],
        answer: 1,
        explanation: 'Mandatory signs are circular; Cautionary signs are triangular; Informatory signs are rectangular.',
      },
      {
        q: 'What does an inverted red-bordered triangle sign mean?',
        hi: 'उल्टे लाल बॉर्डर वाले त्रिकोण चिह्न का क्या मतलब है?',
        options: ['School Ahead', 'Give Way / Yield', 'Hospital Ahead', 'No Parking'],
        answer: 1,
        explanation: 'An inverted triangle is the universal "Give Way" mandatory sign.',
      },
    ],
  },
  {
    id: 'topic-3',
    chapter: 'Chapter 3',
    title: 'Night Driving & Emergency Aid',
    titleHi: 'रात की ड्राइविंग और आपातकालीन मदद',
    questions: [
      {
        q: 'When approaching an oncoming vehicle at night, you should use:',
        hi: 'रात में सामने से आती गाड़ी को देखकर कौन सी लाइट उपयोग करनी चाहिए?',
        options: ['High Beam', 'Hazard Lights', 'Low Beam', 'Turn off headlights'],
        answer: 2,
        explanation: 'Low beam prevents blinding the oncoming driver and reduces head-on collision risk.',
      },
      {
        q: 'Which helpline number is the unified National Emergency Number in India?',
        hi: 'भारत में एकीकृत राष्ट्रीय आपातकालीन हेल्पलाइन नंबर कौन सा है?',
        options: ['1033', '112', '1098', '1912'],
        answer: 1,
        explanation: '112 connects directly to Police, Fire, and Ambulance services across India.',
      },
      {
        q: 'Under the Good Samaritan Law, a helper who takes an accident victim to a hospital:',
        hi: 'गुड समैरिटन कानून के तहत दुर्घटना पीड़ित की मदद करने वाला व्यक्ति:',
        options: ['Must pay admission deposit', 'Is forced to stay for police interrogation', 'Is legally protected from harassment & forced disclosure', 'Must appear in court every week'],
        answer: 2,
        explanation: 'Section 134A protects Good Samaritans from civil/criminal liability and police harassment.',
      },
    ],
  },
  {
    id: 'topic-4',
    chapter: 'Chapter 4',
    title: 'Motor Vehicles Act & Documents',
    titleHi: 'मोटर वाहन अधिनियम और दस्तावेज़',
    questions: [
      {
        q: 'Which digital app documents are legally equivalent to physical DL & RC?',
        hi: 'कौन से डिजिटल दस्तावेज़ फिजिकल DL और RC के बराबर मान्य हैं?',
        options: ['WhatsApp photo', 'DigiLocker & mParivahan', 'Screenshot only', 'Instagram story'],
        answer: 1,
        explanation: 'Ministry of Road Transport accepts electronic DL/RC issued via DigiLocker or mParivahan.',
      },
      {
        q: 'What is the minimum validity rule for a Pollution Under Control (PUC) certificate on older vehicles?',
        hi: 'पुराने वाहनों के लिए PUC सर्टिफिकेट सामान्यतः कितने समय के लिए वैध होता है?',
        options: ['10 years', '6 months (or 1 year for BS-VI)', 'Lifetime', '1 week'],
        answer: 1,
        explanation: 'BS-IV and older vehicles require PUC renewal every 6 months (1 year for new BS-VI).',
      },
      {
        q: 'What is the penalty for blocking an Ambulance / Emergency vehicle under MV Act?',
        hi: 'एम्बुलेंस / इमरजेंसी वाहन का रास्ता रोकने पर कितना जुर्माना है?',
        options: ['₹500', '₹1,000', '₹10,000', '₹200'],
        answer: 2,
        explanation: 'Section 194E imposes up to ₹10,000 fine and/or 6 months imprisonment for not yielding to emergency vehicles.',
      },
    ],
  },
];

export const QUIZ_QUESTIONS = QUIZ_TOPICS.flatMap((t) => t.questions);

export const INDIAN_STATES_MAPS = [
  { stateCode: 'UP', name: 'Uttar Pradesh', sizeMB: 42, highways: ['NH-19', 'Yamuna Exp', 'Purvanchal Exp', 'NH-27'], cities: ['Lucknow', 'Varanasi', 'Mirzapur', 'Prayagraj', 'Kanpur', 'Agra', 'Noida'] },
  { stateCode: 'MH', name: 'Maharashtra', sizeMB: 48, highways: ['Mumbai-Pune Exp', 'Samruddhi Mahamarg', 'NH-48'], cities: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad'] },
  { stateCode: 'DL', name: 'Delhi NCR', sizeMB: 18, highways: ['Ring Road', 'NH-44', 'DND Flyway', 'Dwarka Exp'], cities: ['New Delhi', 'Noida', 'Gurugram', 'Ghaziabad', 'Faridabad'] },
  { stateCode: 'BR', name: 'Bihar', sizeMB: 29, highways: ['NH-31', 'NH-27', 'Atal Path'], cities: ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga'] },
  { stateCode: 'RJ', name: 'Rajasthan', sizeMB: 45, highways: ['NH-48', 'Delhi-Mumbai Exp', 'NH-62'], cities: ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota', 'Ajmer'] },
  { stateCode: 'MP', name: 'Madhya Pradesh', sizeMB: 38, highways: ['NH-44', 'NH-52', 'NH-30'], cities: ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'] },
  { stateCode: 'GJ', name: 'Gujarat', sizeMB: 34, highways: ['NE-1', 'NH-48', 'NH-27'], cities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar'] },
  { stateCode: 'TN', name: 'Tamil Nadu', sizeMB: 36, highways: ['NH-44', 'ECR', 'NH-48'], cities: ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem'] },
  { stateCode: 'KA', name: 'Karnataka', sizeMB: 37, highways: ['Bengaluru-Mysuru Exp', 'NH-48', 'NH-44'], cities: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'] },
  { stateCode: 'WB', name: 'West Bengal', sizeMB: 31, highways: ['NH-19', 'NH-16', 'NH-12'], cities: ['Kolkata', 'Siliguri', 'Durgapur', 'Asansol', 'Howrah'] },
  { stateCode: 'HR', name: 'Haryana', sizeMB: 22, highways: ['NH-44', 'KMP Exp', 'NH-48'], cities: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Hisar'] },
  { stateCode: 'PB', name: 'Punjab', sizeMB: 21, highways: ['NH-44', 'NH-5', 'NH-7'], cities: ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala'] },
];

export const INITIAL_COMMUNITY_POSTS = [
  {
    id: 'post-1',
    author: 'Amit Verma',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Amit',
    location: 'Varanasi, UP',
    message: 'Just completed the Revision Quiz with 6/6! Great initiative by Traffic Rakshak family. Everyone please wear ISI helmet on highways.',
    link: 'https://parivahan.gov.in',
    image: '',
    likes: 24,
    time: '2 hours ago',
  },
  {
    id: 'post-2',
    author: 'Priya Singh',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Priya',
    location: 'Pune, MH',
    message: 'Downloaded the Maharashtra offline map and Handbook PDF. Very helpful while traveling through ghat sections where network drops.',
    link: '',
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=75',
    likes: 18,
    time: '5 hours ago',
  },
];

export const INITIAL_CHAT_MESSAGES = [
  { id: 'msg-1', sender: 'Traffic Rakshak Bot', text: 'Welcome to Traffic Rakshak Community Chat! Share road updates, fog alerts, or ask DL exam questions respectfully.', time: '09:00 AM', isBot: true },
  { id: 'msg-2', sender: 'Rahul K (Lucknow)', text: 'Dense fog reported near Kanpur-Lucknow highway early morning. Drive on low beam!', time: '10:15 AM', isBot: false },
  { id: 'msg-3', sender: 'Sneha M (Delhi)', text: 'Any tips for the Figure-8 bike driving test at RTO?', time: '11:02 AM', isBot: false },
];

export const IMPORTANT_TRAFFIC_LINKS = [
  { title: 'Parivahan Sewa Portal', desc: 'Official MoRTH portal for RC, DL & Vehicle services', url: 'https://parivahan.gov.in/', badge: 'Official' },
  { title: 'Apply Driving Licence (Sarathi)', desc: 'New Learner License (LLR), Permanent DL & Renewal', url: 'https://sarathi.parivahan.gov.in/', badge: 'Apply' },
  { title: 'e-Challan Check & Pay', desc: 'Check pending traffic challans & pay securely online', url: 'https://echallan.parivahan.gov.in/', badge: 'Challan' },
  { title: 'DigiLocker Documents', desc: 'Store legally valid digital DL, RC & Insurance', url: 'https://www.digilocker.gov.in/', badge: 'Docs' },
  { title: 'mParivahan App Portal', desc: 'Virtual RC/DL and vehicle verification service', url: 'https://parivahan.gov.in/parivahan/', badge: 'App' },
  { title: 'MoRTH Road Safety', desc: 'Government road safety campaigns, rules & guidelines', url: 'https://morth.nic.in/', badge: 'Gov' },
];

// Indian State RTO code map for Vehicle Verification decoder
export const RTO_STATE_MAP = {
  UP: 'Uttar Pradesh', MH: 'Maharashtra', DL: 'Delhi', BR: 'Bihar', RJ: 'Rajasthan',
  MP: 'Madhya Pradesh', GJ: 'Gujarat', TN: 'Tamil Nadu', KA: 'Karnataka', WB: 'West Bengal',
  HR: 'Haryana', PB: 'Punjab', KL: 'Kerala', TS: 'Telangana', AP: 'Andhra Pradesh',
  OR: 'Odisha', OD: 'Odisha', JH: 'Jharkhand', CG: 'Chhattisgarh', UK: 'Uttarakhand',
  HP: 'Himachal Pradesh', JK: 'Jammu & Kashmir', AS: 'Assam', GA: 'Goa', CH: 'Chandigarh',
  BH: 'Bharat Series (All India)',
};

export const RTO_CITY_SAMPLE = {
  // Uttar Pradesh
  UP14: 'Ghaziabad RTO', UP15: 'Meerut RTO', UP16: 'Noida (Gautam Buddha Nagar) RTO', UP21: 'Moradabad RTO',
  UP25: 'Bareilly RTO', UP32: 'Lucknow RTO', UP42: 'Ayodhya (Faizabad) RTO', UP53: 'Gorakhpur RTO',
  UP62: 'Jaunpur RTO', UP63: 'Mirzapur RTO', UP64: 'Sonbhadra RTO', UP65: 'Varanasi RTO',
  UP66: 'Bhadohi (SRN) RTO', UP67: 'Chandauli RTO', UP70: 'Prayagraj RTO', UP78: 'Kanpur Nagar RTO',
  UP80: 'Agra RTO', UP81: 'Aligarh RTO', UP85: 'Mathura RTO', UP93: 'Jhansi RTO',
  // Delhi
  DL01: 'Mall Road (North Delhi) RTO', DL02: 'Tilak Marg (New Delhi) RTO', DL03: 'Sheikh Sarai (South Delhi) RTO',
  DL04: 'Janakpuri (West Delhi) RTO', DL05: 'Loni Road (North East) RTO', DL06: 'Sarai Kale Khan (Central) RTO',
  DL07: 'Mayur Vihar (East Delhi) RTO', DL08: 'Wazirpur (North West) RTO', DL09: 'Dwarka (South West) RTO',
  DL10: 'Raja Garden (West) RTO', DL11: 'Rohini RTO', DL12: 'Vasant Vihar RTO', DL13: 'Surajmal Vihar RTO',
  // Maharashtra
  MH01: 'Mumbai Central (Tardeo) RTO', MH02: 'Mumbai West (Andheri) RTO', MH03: 'Mumbai East (Wadala) RTO',
  MH04: 'Thane RTO', MH05: 'Kalyan RTO', MH09: 'Kolhapur RTO', MH12: 'Pune RTO', MH14: 'Pimpri-Chinchwad RTO',
  MH15: 'Nashik RTO', MH20: 'Chhatrapati Sambhajinagar RTO', MH31: 'Nagpur West RTO', MH43: 'Navi Mumbai (Vashi) RTO',
  // Bihar, Rajasthan, MP, Gujarat, South & East
  BR01: 'Patna RTO', BR02: 'Gaya RTO', BR06: 'Muzaffarpur RTO', BR11: 'Purnia RTO',
  RJ01: 'Ajmer RTO', RJ14: 'Jaipur South RTO', RJ19: 'Jodhpur RTO', RJ20: 'Kota RTO', RJ27: 'Udaipur RTO',
  MP04: 'Bhopal RTO', MP07: 'Gwalior RTO', MP09: 'Indore RTO', MP20: 'Jabalpur RTO',
  GJ01: 'Ahmedabad RTO', GJ03: 'Rajkot RTO', GJ05: 'Surat RTO', GJ06: 'Vadodara RTO',
  KA01: 'Koramangala (Bengaluru Central) RTO', KA02: 'Rajajinagar (Bengaluru West) RTO', KA03: 'Indiranagar (Bengaluru East) RTO',
  KA05: 'Jayanagar (Bengaluru South) RTO', KA09: 'Mysuru West RTO',
  TN01: 'Chennai Central (Ayanavaram) RTO', TN02: 'Chennai North West RTO', TN09: 'Chennai West RTO', TN37: 'Coimbatore South RTO',
  WB01: 'Kolkata (Beltala) RTO', WB02: 'Kolkata North RTO', WB74: 'Siliguri RTO',
  HR26: 'Gurugram RTO', HR51: 'Faridabad RTO', PB01: 'Chandigarh / Punjab State', PB10: 'Ludhiana RTO',
};

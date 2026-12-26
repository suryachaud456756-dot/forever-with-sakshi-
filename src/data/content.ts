export interface MemoryPhoto {
  id: number;
  src: string;
  alt: string;
  label: string;
  caption: string;
  orientation: 'landscape' | 'portrait';
}

export const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 1,
    src: '/assets/aistudio/memory-1.jpg_0fe7e70d.jpg',
    alt: 'Memory 1 — Sakshi and SuryaPratap sitting together on the red velvet sofa',
    label: '01',
    caption: 'A quiet moment, just the two of us.',
    orientation: 'landscape',
  },
  {
    id: 2,
    src: '/assets/aistudio/memory-2.jpg_aa74ce52.png',
    alt: 'Memory 2 — Matching outfits standing side by side',
    label: '02',
    caption: 'Matching smiles, effortless happiness.',
    orientation: 'landscape',
  },
  {
    id: 3,
    src: '/assets/aistudio/memory-3.jpg_58ec6a92.png',
    alt: 'Memory 3 — Together beneath the cherry blossom tree',
    label: '03',
    caption: 'Under the blossoms, a favorite place to be.',
    orientation: 'portrait',
  },
];

export interface BalloonTheme {
  id: number;
  name: string;
  highlight: string;
  body: string;
  deep: string;
  glow: string;
  duration: string;
  delay: string;
  offsetY: number;
}

export const BALLOON_THEMES: BalloonTheme[] = [
  {
    id: 1,
    name: 'Deep Ruby',
    highlight: '#e34b63',
    body: '#a3142a',
    deep: '#4d0612',
    glow: 'rgba(184, 29, 52, 0.45)',
    duration: '4.4s',
    delay: '0s',
    offsetY: 0,
  },
  {
    id: 2,
    name: 'Antique Gold',
    highlight: '#f7e1a8',
    body: '#c89b48',
    deep: '#5f4214',
    glow: 'rgba(216, 180, 110, 0.42)',
    duration: '5.0s',
    delay: '0.4s',
    offsetY: 16,
  },
  {
    id: 3,
    name: 'Velvet Burgundy',
    highlight: '#9c2c44',
    body: '#5d1022',
    deep: '#24040c',
    glow: 'rgba(130, 26, 48, 0.45)',
    duration: '4.8s',
    delay: '0.9s',
    offsetY: 4,
  },
  {
    id: 4,
    name: 'Garnet Red',
    highlight: '#d43a4d',
    body: '#8b1120',
    deep: '#3d040b',
    glow: 'rgba(165, 24, 42, 0.42)',
    duration: '4.3s',
    delay: '0.2s',
    offsetY: 18,
  },
  {
    id: 5,
    name: 'Rosewood',
    highlight: '#c86475',
    body: '#7d2838',
    deep: '#330c14',
    glow: 'rgba(155, 58, 76, 0.4)',
    duration: '5.2s',
    delay: '1.1s',
    offsetY: 2,
  },
  {
    id: 6,
    name: 'Champagne Gold',
    highlight: '#fff0ca',
    body: '#d8b46e',
    deep: '#6e5120',
    glow: 'rgba(232, 198, 130, 0.4)',
    duration: '4.6s',
    delay: '0.6s',
    offsetY: 14,
  },
  {
    id: 7,
    name: 'Dark Merlot',
    highlight: '#8a2338',
    body: '#4c0b1a',
    deep: '#1d0208',
    glow: 'rgba(116, 20, 42, 0.42)',
    duration: '4.9s',
    delay: '1.4s',
    offsetY: 6,
  },
  {
    id: 8,
    name: 'Crimson Velvet',
    highlight: '#f05462',
    body: '#b5172e',
    deep: '#4f0713',
    glow: 'rgba(204, 34, 58, 0.46)',
    duration: '4.5s',
    delay: '0.3s',
    offsetY: 20,
  },
  {
    id: 9,
    name: 'Burnished Bronze',
    highlight: '#e6b27c',
    body: '#9c5d32',
    deep: '#3e200d',
    glow: 'rgba(178, 110, 62, 0.4)',
    duration: '5.1s',
    delay: '0.8s',
    offsetY: 8,
  },
  {
    id: 10,
    name: 'Wine Plum',
    highlight: '#b83e63',
    body: '#6e1432',
    deep: '#290412',
    glow: 'rgba(148, 30, 68, 0.42)',
    duration: '4.7s',
    delay: '1.2s',
    offsetY: 12,
  },
];

// Exact verbatim letter paragraphs — DO NOT edit spelling, grammar, punctuation, Hinglish, or emojis.
export const LOVE_LETTER_PARAGRAPHS: string[] = [
  'Happy New Year Meri pyare Babu ❤️🥹',
  'Suno Babu ek aur saal khatam ho gaya hai aur ek naya saal shuru ho gaya hai Pata hai main nahi jaanta ki aane wala time humare liye kaisa hoga lekin bas itna chahta hoon ki har saal tum mere saath raho. ❤️',
  'pichhle saal mein humne kitni saari baatein ki kitni hasi-mazaak ki kabhi chhoti-chhoti baaton par naraz bhi hue 😂😘 lekin in sabke beech tum mere liye bahut special ban gayi ho Tumse baat karna tumhare saath time spend karna aur tumhari chhoti-chhoti baatein sunna mujhe bahut achha lagta hai I literally love it 💋',
  'Main ye nahi bolunga ki humare beech kabhi problems nahi aayengi kyunki har relationship mein ups and downs hote hain Lekin main itna zaroor Janta hoon ki Main tumara sath nhi chhodunga. Agar kabhi mujhse koi galti ho jaaye toh mujhe samjha dena aur agar tumse ho toh main bhi tumhe samjhane ki poori koshish karunga ❤️ and sorry main aap ki baat matalab ham dono ke beech ki baat bol deta hu sorry yaar ab nhi hoga pakka promise ❤️❤️ yaar galti ho gayi thi 😭 kyonki main chahta hu ki koi ladki mere mere se apni baat share kare jaisaain main karta hu aap se ❤️ and sorry fir se kyon ki main aap ka dil dukha deta hun viswah Tod deta hun ye harkatein karke ❤️',
  'sakshi bas ek hi wish hai ki iss naye saal mein tum bahut khush raho tumhare saare dreams poore hon aur tumhare face par hamesha smile rahe or hn board exam best Jaye Main chahta hoon ki aane wale saal mein hum aur zyada memories banayein saath mein hasein baatein kare aur ek dusre ko aur achhe se samjhein and aap ki bahut yaad aati hai mere ko 😭 🤌🏻 mujhe pata hai ki main aap ke bina kaisa rehta hu i miss you babuuu so much ❤️',
  'Thank you meri life mein aane ke liye Tum mere liye bahut special ho aur main nahi chahta ki tum kabhi apni importance bhoolo.',
  'Happy New Year babe ❤️',
  'I love you so much I hope ye saal hum dono ke liye bahut saari khushiyan aur beautiful memories lekar aaye. 🫶🏻',
  'Always yours. ❤',
];

// Exact verbatim 12 Yes / No questions — DO NOT edit wording.
export const TWELVE_QUESTIONS: string[] = [
  'kyaa aap mere se pyar karta ho or aager karte ho to aage bhi karoge ?',
  'kya aap mere liye loyal ho? Aur agar loyal ho to aage bhi rahoge?',
  'kya aap mere sath khud Ko bilkul safe aur comfortable mahsoos karte ho?',
  'kyaa tumhe lagta hai main tumhe ache se samjhta hoon?',
  'Kya koi aisi baat hai jo tum mujhse kehna chahti ho par keh nahi pa rahi?',
  'Kya tumhe lagta hai main tumhe utna pyaar aur waqt deta hoon jitna tum deserve karti ho?',
  'Kya tumhe kabhi aisa lagta hai ki main tumhari kisi baat ko ignore kar deta hoon?',
  'Kya tumhe kabhi aisa mehsoos hota hai ki main tumhe khone se darta hoon?',
  'Kya tumhe kabhi mere kisi faisle ya baat par bharosa karne mein mushkil hui hai?',
  'kyaa tum mere se koi aisa promise karna chahte ho jo main hamesha nibhaun?',
  'Kya agar puri duniya tumhare khilaf ho jaaye, toh tumhe pura yakeen hai ki main tumhare saath khada rahunga?',
  'Kya tumhe is baat ka dar lagta hai ki kahin waqt ke saath humare beech ka ye pyaar kam na ho jaaye?',
];

export type MealId = 'breakfast' | 'lunch' | 'dinner';

export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface FloorInfo {
  id: string;
  label: string;
  shortLabel: string;
  posterLines: [string, string];
  wing: string;
  posterColor: string;
  posterHighlight: string;
  posterDeep: string;
  posterHeadlineColor: string;
  posterUiColor: string;
  numberBadgeBg: string;
  numberBadgeText: string;
  accentCtaBg: string;
  accentCtaText: string;
}

export interface ItemPlacement {
  centerX: number;
  liftBottom: number;
  imgWidth: number;
  rotate?: number;
}

export interface FoodLayerItem {
  id: string;
  name: string;
  src: string;
  alt: string;
  kind: 'plate' | 'bowl' | 'glass';
  bottomPadRatio: number;
  visibleWidthRatio: number;
  opaqueCenterXPct: number;
  clipPath?: string;
  zIndex: number;
  parallaxDepth: number;
  dropDelay: number;
  desktop: ItemPlacement;
  mobile: ItemPlacement;
}

export interface MealConfig {
  id: MealId;
  label: string;
  desktopTitle: string;
  mobileTitleLines: string[];
  wallColor: string;
  wallHighlight: string;
  wallDeep: string;
  tableTint: string;
  headlineColor: string;
  uiColor: string;
  uiMutedColor: string;
  servingTimeBig: string;
  servingWindow: string;
  /** 24-hour start time in Asia/Kolkata used to block future/unstarted meals */
  startHourIst: number;
  startMinuteIst: number;
  tagline: string;
  dishes: string[];
  heroStampSrc: string;
  heroStampAlt: string;
  items: FoodLayerItem[];
}

export interface DayMenu {
  id: DayId;
  day: string;
  shortDay: string;
  breakfast: string[];
  lunch: string[];
  dinner: string[];
}

/**
 * Single real or sample rating entry.
 * For real browser ratings, unique key MUST be `${dateIso}::${mealId}` (one vote per meal date & meal, regardless of floor).
 */
export interface RatingRecord {
  id: string;
  dateIso: string; // YYYY-MM-DD in Asia/Kolkata
  mealId: MealId;
  floorId: string;
  score: number; // 1..5
  note: string;
  updatedAt: string; // ISO timestamp
}

/** Map of `${dateIso}::${mealId}` -> RatingRecord for real browser ratings */
export type RatingRecordMap = Record<string, RatingRecord>;

/** Single source-of-truth threshold constant */
export const MIN_RATINGS = 5;

export const RATING_DISCLAIMER =
  'Self-reported, saved in this browser only. Not verified floor results.';

export const RATING_WALL_COLOR = '#12704A';
export const CREAM = '#FBE7C2';
export const INK = '#4A0F12';

export const MEAL_ORDER: MealId[] = ['breakfast', 'lunch', 'dinner'];

export const FLOORS: FloorInfo[] = [
  {
    id: 'floor-0',
    label: 'Ground Floor',
    shortLabel: 'G',
    posterLines: ['GROUND', 'FLOOR'],
    wing: 'East Block',
    posterColor: '#BF2413',
    posterHighlight: '#DE3B24',
    posterDeep: '#7D1209',
    posterHeadlineColor: '#FBE7C2',
    posterUiColor: '#FBE7C2',
    numberBadgeBg: '#BF2413',
    numberBadgeText: '#FBE7C2',
    accentCtaBg: '#FBE7C2',
    accentCtaText: '#4A0F12',
  },
  {
    id: 'floor-1',
    label: '1st Floor',
    shortLabel: '1',
    posterLines: ['FIRST', 'FLOOR'],
    wing: 'Main Wing',
    posterColor: '#12704A',
    posterHighlight: '#1D9464',
    posterDeep: '#09432B',
    posterHeadlineColor: '#FBE7C2',
    posterUiColor: '#FBE7C2',
    numberBadgeBg: '#12704A',
    numberBadgeText: '#FBE7C2',
    accentCtaBg: '#FBE7C2',
    accentCtaText: '#4A0F12',
  },
  {
    id: 'floor-2',
    label: '2nd Floor',
    shortLabel: '2',
    posterLines: ['SECOND', 'FLOOR'],
    wing: 'Main Wing',
    posterColor: '#E39A0B',
    posterHighlight: '#F5BC38',
    posterDeep: '#A66203',
    posterHeadlineColor: '#5D120E',
    posterUiColor: '#4A0F12',
    numberBadgeBg: '#E39A0B',
    numberBadgeText: '#4A0F12',
    accentCtaBg: '#4A0F12',
    accentCtaText: '#FBE7C2',
  },
  {
    id: 'floor-3',
    label: '3rd Floor',
    shortLabel: '3',
    posterLines: ['THIRD', 'FLOOR'],
    wing: 'North Wing',
    posterColor: '#17668C',
    posterHighlight: '#2785B2',
    posterDeep: '#0D3F59',
    posterHeadlineColor: '#FBE7C2',
    posterUiColor: '#FBE7C2',
    numberBadgeBg: '#17668C',
    numberBadgeText: '#FBE7C2',
    accentCtaBg: '#FBE7C2',
    accentCtaText: '#4A0F12',
  },
  {
    id: 'floor-4',
    label: '4th Floor',
    shortLabel: '4',
    posterLines: ['FOURTH', 'FLOOR'],
    wing: 'Terrace Wing',
    posterColor: '#7D283A',
    posterHighlight: '#A33A50',
    posterDeep: '#4B1420',
    posterHeadlineColor: '#FBE7C2',
    posterUiColor: '#FBE7C2',
    numberBadgeBg: '#7D283A',
    numberBadgeText: '#FBE7C2',
    accentCtaBg: '#FBE7C2',
    accentCtaText: '#4A0F12',
  },
];

export const WEEKLY_MENU: DayMenu[] = [
  {
    id: 'mon',
    day: 'Monday',
    shortDay: 'Mon',
    breakfast: ['Poha with Sev', 'Masala Chai', 'Banana'],
    lunch: ['Dal Tadka', 'Mixed Veg Sabzi', 'Steamed Rice', 'Roti', 'Masala Chaas'],
    dinner: ['Stuffed Paratha', 'Curd & Pickle', 'Dal Fry'],
  },
  {
    id: 'tue',
    day: 'Tuesday',
    shortDay: 'Tue',
    breakfast: ['Idli Sambar', 'Coconut Chutney', 'Filter Coffee'],
    lunch: ['Chole Bhature', 'Pickled Onions', 'Masala Chaas'],
    dinner: ['Veg Thali', 'Paneer Curry', 'Roti & Rice', 'Gulab Jamun'],
  },
  {
    id: 'wed',
    day: 'Wednesday',
    shortDay: 'Wed',
    breakfast: ['Upma with Cashews', 'Tomato Chutney', 'Hot Milk'],
    lunch: ['Veg Thali', 'Dal Tadka', 'Dry Sabzi', 'Salad'],
    dinner: ['Masala Dosa', 'Sambar', 'Coconut Chutney'],
  },
  {
    id: 'thu',
    day: 'Thursday',
    shortDay: 'Thu',
    breakfast: ['Masala Omelette', 'Butter & Jam Toast', 'Masala Chai'],
    lunch: ['Mixed Veg Sabzi', 'Dal Tadka', 'Jeera Rice', 'Roti'],
    dinner: ['Chole Bhature', 'Green Chilli & Lemon', 'Masala Chaas'],
  },
  {
    id: 'fri',
    day: 'Friday',
    shortDay: 'Fri',
    breakfast: ['Masala Dosa', 'Idli Sambar', 'Poha & Upma'],
    lunch: ['Veg Thali', 'Chole Bhature', 'Dal Tadka', 'Masala Chaas'],
    dinner: ['Stuffed Paratha', 'Mixed Veg Sabzi', 'Dal Tadka', 'Masala Chaas'],
  },
  {
    id: 'sat',
    day: 'Saturday',
    shortDay: 'Sat',
    breakfast: ['Stuffed Paratha', 'Fresh Curd', 'Mixed Pickle'],
    lunch: ['Chole Bhature', 'Dal Tadka', 'Masala Chaas'],
    dinner: ['Veg Thali', 'Paneer Curry', 'Gulab Jamun'],
  },
  {
    id: 'sun',
    day: 'Sunday',
    shortDay: 'Sun',
    breakfast: ['Masala Dosa', 'Omelette & Toast', 'Upma'],
    lunch: ['Special Veg Thali', 'Paneer Curry', 'Mixed Veg Sabzi', 'Gulab Jamun'],
    dinner: ['Stuffed Paratha', 'Dal Tadka', 'Masala Chaas'],
  },
];

export const PLATE_CORNER_CLIP =
  'polygon(0% 0%, 100% 0%, 100% 82.6%, 86.2% 82.6%, 86.2% 100%, 0% 100%)';

export const MEALS: Record<MealId, MealConfig> = {
  breakfast: {
    id: 'breakfast',
    label: 'Breakfast',
    desktopTitle: 'BREAKFAST',
    mobileTitleLines: ['BREAK', 'FAST'],
    wallColor: '#E39A0B',
    wallHighlight: '#F5BC38',
    wallDeep: '#B36C04',
    tableTint: '#C87C06',
    headlineColor: '#6E160D',
    uiColor: '#4A0F12',
    uiMutedColor: 'rgba(74, 15, 18, 0.85)',
    servingTimeBig: '07:30',
    servingWindow: '7:30 – 9:30 AM',
    startHourIst: 7,
    startMinuteIst: 30,
    tagline: 'Masala dosa, idli sambar, poha, upma and omelette.',
    dishes: ['Masala Dosa', 'Idli Sambar', 'Poha with Sev', 'Upma & Chutney', 'Masala Omelette'],
    heroStampSrc: '/food/opt/masala-dosa-plate.webp',
    heroStampAlt: 'Golden rolled masala dosa with sambar and coconut chutney on a steel plate',
    items: [
      {
        id: 'bf-idli',
        name: 'Idli Sambar & Chutney',
        src: '/food/opt/idli-sambar-chutney.webp',
        alt: 'Three steamed idlis with sambar and coconut chutney on a steel plate',
        kind: 'plate',
        bottomPadRatio: 0.12,
        visibleWidthRatio: 0.81,
        opaqueCenterXPct: 52.8,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 12,
        parallaxDepth: -0.35,
        dropDelay: 0.08,
        desktop: { centerX: 23, liftBottom: 24, imgWidth: 42, rotate: -1.5 },
        mobile: { centerX: 27, liftBottom: 27, imgWidth: 62, rotate: -1.5 },
      },
      {
        id: 'bf-poha',
        name: 'Poha with Sev',
        src: '/food/opt/poha-plate.webp',
        alt: 'Yellow poha topped with peanuts, sev, and coriander on a steel plate',
        kind: 'plate',
        bottomPadRatio: 0.113,
        visibleWidthRatio: 0.81,
        opaqueCenterXPct: 52.8,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 14,
        parallaxDepth: -0.25,
        dropDelay: 0.12,
        desktop: { centerX: 77, liftBottom: 24, imgWidth: 41, rotate: 1.5 },
        mobile: { centerX: 74, liftBottom: 26, imgWidth: 60, rotate: 1.5 },
      },
      {
        id: 'bf-upma',
        name: 'Upma & Chutney',
        src: '/food/opt/upma-chutney-plate.webp',
        alt: 'Semolina upma with cashews and red chutney on a steel plate',
        kind: 'plate',
        bottomPadRatio: 0.113,
        visibleWidthRatio: 0.81,
        opaqueCenterXPct: 52.8,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 18,
        parallaxDepth: 0.45,
        dropDelay: 0.18,
        desktop: { centerX: 16, liftBottom: 2, imgWidth: 32, rotate: -1 },
        mobile: { centerX: 22, liftBottom: 3, imgWidth: 46, rotate: -1 },
      },
      {
        id: 'bf-omelette',
        name: 'Masala Omelette & Toast',
        src: '/food/opt/omelette-bread-plate.webp',
        alt: 'Folded masala omelette with butter and jam toast on a steel plate',
        kind: 'plate',
        bottomPadRatio: 0.113,
        visibleWidthRatio: 0.81,
        opaqueCenterXPct: 52.7,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 20,
        parallaxDepth: 0.5,
        dropDelay: 0.22,
        desktop: { centerX: 83, liftBottom: 2, imgWidth: 33, rotate: 1.5 },
        mobile: { centerX: 78, liftBottom: 3, imgWidth: 48, rotate: 1.5 },
      },
      {
        id: 'bf-dosa',
        name: 'Masala Dosa',
        src: '/food/opt/masala-dosa-plate.webp',
        alt: 'Golden rolled masala dosa with sambar and coconut chutney on a steel plate',
        kind: 'plate',
        bottomPadRatio: 0.113,
        visibleWidthRatio: 0.81,
        opaqueCenterXPct: 52.8,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 28,
        parallaxDepth: 0.9,
        dropDelay: 0,
        desktop: { centerX: 50, liftBottom: 3, imgWidth: 50, rotate: 0 },
        mobile: { centerX: 50, liftBottom: 9, imgWidth: 74, rotate: 0 },
      },
    ],
  },
  lunch: {
    id: 'lunch',
    label: 'Lunch',
    desktopTitle: 'LUNCH',
    mobileTitleLines: ['LUN', 'CH'],
    wallColor: '#BF2413',
    wallHighlight: '#DE3B24',
    wallDeep: '#84140A',
    tableTint: '#9D1B0D',
    headlineColor: '#FBE7C2',
    uiColor: '#FBE7C2',
    uiMutedColor: 'rgba(251, 231, 194, 0.88)',
    servingTimeBig: '12:30',
    servingWindow: '12:30 – 2:30 PM',
    startHourIst: 12,
    startMinuteIst: 30,
    tagline: 'Veg thali, chole bhature, dal tadka, sabzi and chaas.',
    dishes: ['Veg Thali', 'Chole Bhature', 'Dal Tadka', 'Mixed Veg Sabzi', 'Masala Chaas'],
    heroStampSrc: '/food/opt/indian-veg-thali.webp',
    heroStampAlt: 'Divided steel thali with rice, dal, paneer curry, sabzi, rotis, salad, and gulab jamun',
    items: [
      {
        id: 'ln-chole',
        name: 'Chole Bhature',
        src: '/food/opt/chole-bhature-plate.webp',
        alt: 'Chole bhature with red onions, green chili, lemon, and pickle on a steel plate',
        kind: 'plate',
        bottomPadRatio: 0.12,
        visibleWidthRatio: 0.81,
        opaqueCenterXPct: 52.8,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 14,
        parallaxDepth: -0.35,
        dropDelay: 0.08,
        desktop: { centerX: 25, liftBottom: 22, imgWidth: 44, rotate: -1.5 },
        mobile: { centerX: 28, liftBottom: 25, imgWidth: 62, rotate: -1.5 },
      },
      {
        id: 'ln-chaas',
        name: 'Masala Chaas',
        src: '/food/opt/masala-chaas-glass.webp',
        alt: 'Chilled spiced buttermilk garnished with roasted cumin and herbs in a steel glass',
        kind: 'glass',
        bottomPadRatio: 0.323,
        visibleWidthRatio: 0.283,
        opaqueCenterXPct: 49.8,
        clipPath: 'inset(14% 30% 28% 30%)',
        zIndex: 16,
        parallaxDepth: -0.2,
        dropDelay: 0.14,
        desktop: { centerX: 79, liftBottom: 17, imgWidth: 54, rotate: 0 },
        mobile: { centerX: 80, liftBottom: 22, imgWidth: 74, rotate: 0 },
      },
      {
        id: 'ln-thali',
        name: 'Indian Veg Thali',
        src: '/food/opt/indian-veg-thali.webp',
        alt: 'Divided steel thali with rice, dal, paneer curry, sabzi, rotis, salad, and gulab jamun',
        kind: 'plate',
        bottomPadRatio: 0.12,
        visibleWidthRatio: 0.8,
        opaqueCenterXPct: 52.3,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 25,
        parallaxDepth: 0.85,
        dropDelay: 0,
        desktop: { centerX: 50, liftBottom: 4, imgWidth: 52, rotate: 0 },
        mobile: { centerX: 50, liftBottom: 10, imgWidth: 78, rotate: 0 },
      },
      {
        id: 'ln-dal',
        name: 'Dal Tadka',
        src: '/food/opt/dal-tadka-bowl.webp',
        alt: 'Yellow dal tadka garnished with chopped coriander in a steel katori',
        kind: 'bowl',
        bottomPadRatio: 0.282,
        visibleWidthRatio: 0.429,
        opaqueCenterXPct: 49.8,
        clipPath: 'inset(26% 24% 26% 24%)',
        zIndex: 32,
        parallaxDepth: 1.1,
        dropDelay: 0.2,
        desktop: { centerX: 20, liftBottom: -1, imgWidth: 36, rotate: 0 },
        mobile: { centerX: 22, liftBottom: 1, imgWidth: 52, rotate: 0 },
      },
      {
        id: 'ln-sabzi',
        name: 'Mixed Veg Sabzi',
        src: '/food/opt/mixed-veg-sabzi-bowl.webp',
        alt: 'Mixed vegetable sabzi with carrots, peas, potatoes, and cauliflower in a steel katori',
        kind: 'bowl',
        bottomPadRatio: 0.286,
        visibleWidthRatio: 0.435,
        opaqueCenterXPct: 49.8,
        clipPath: 'inset(26% 24% 26% 24%)',
        zIndex: 34,
        parallaxDepth: 1.15,
        dropDelay: 0.25,
        desktop: { centerX: 80, liftBottom: -1, imgWidth: 36, rotate: 0 },
        mobile: { centerX: 79, liftBottom: 1, imgWidth: 52, rotate: 0 },
      },
    ],
  },
  dinner: {
    id: 'dinner',
    label: 'Dinner',
    desktopTitle: 'DINNER',
    mobileTitleLines: ['DIN', 'NER'],
    wallColor: '#17668C',
    wallHighlight: '#2785B2',
    wallDeep: '#0D3F59',
    tableTint: '#114F6E',
    headlineColor: '#FBE7C2',
    uiColor: '#FBE7C2',
    uiMutedColor: 'rgba(251, 231, 194, 0.88)',
    servingTimeBig: '20:00',
    servingWindow: '8:00 – 10:00 PM',
    startHourIst: 20,
    startMinuteIst: 0,
    tagline: 'Stuffed parathas, veg thali, dal tadka, sabzi and chaas.',
    dishes: ['Stuffed Paratha', 'Veg Thali', 'Dal Tadka', 'Mixed Veg Sabzi', 'Masala Chaas'],
    heroStampSrc: '/food/opt/stuffed-paratha-plate.webp',
    heroStampAlt: 'Two stuffed parathas with curd and mixed pickle on a steel plate',
    items: [
      {
        id: 'dn-thali',
        name: 'Indian Veg Thali',
        src: '/food/opt/indian-veg-thali.webp',
        alt: 'Divided steel thali with rice, dal, paneer curry, sabzi, rotis, salad, and gulab jamun',
        kind: 'plate',
        bottomPadRatio: 0.12,
        visibleWidthRatio: 0.8,
        opaqueCenterXPct: 52.3,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 14,
        parallaxDepth: -0.35,
        dropDelay: 0.08,
        desktop: { centerX: 25, liftBottom: 22, imgWidth: 44, rotate: -1.2 },
        mobile: { centerX: 28, liftBottom: 25, imgWidth: 62, rotate: -1.2 },
      },
      {
        id: 'dn-chaas',
        name: 'Masala Chaas',
        src: '/food/opt/masala-chaas-glass.webp',
        alt: 'Chilled spiced buttermilk garnished with roasted cumin and herbs in a steel glass',
        kind: 'glass',
        bottomPadRatio: 0.323,
        visibleWidthRatio: 0.283,
        opaqueCenterXPct: 49.8,
        clipPath: 'inset(14% 30% 28% 30%)',
        zIndex: 16,
        parallaxDepth: -0.2,
        dropDelay: 0.14,
        desktop: { centerX: 78, liftBottom: 17, imgWidth: 54, rotate: 0 },
        mobile: { centerX: 79, liftBottom: 22, imgWidth: 74, rotate: 0 },
      },
      {
        id: 'dn-paratha',
        name: 'Stuffed Paratha',
        src: '/food/opt/stuffed-paratha-plate.webp',
        alt: 'Two stuffed parathas with curd and mixed pickle on a steel plate',
        kind: 'plate',
        bottomPadRatio: 0.112,
        visibleWidthRatio: 0.81,
        opaqueCenterXPct: 52.8,
        clipPath: PLATE_CORNER_CLIP,
        zIndex: 26,
        parallaxDepth: 0.85,
        dropDelay: 0,
        desktop: { centerX: 50, liftBottom: 4, imgWidth: 50, rotate: 0 },
        mobile: { centerX: 50, liftBottom: 10, imgWidth: 76, rotate: 0 },
      },
      {
        id: 'dn-sabzi',
        name: 'Mixed Veg Sabzi',
        src: '/food/opt/mixed-veg-sabzi-bowl.webp',
        alt: 'Mixed vegetable sabzi with carrots, peas, potatoes, and cauliflower in a steel katori',
        kind: 'bowl',
        bottomPadRatio: 0.286,
        visibleWidthRatio: 0.435,
        opaqueCenterXPct: 49.8,
        clipPath: 'inset(26% 24% 26% 24%)',
        zIndex: 31,
        parallaxDepth: 1.05,
        dropDelay: 0.19,
        desktop: { centerX: 20, liftBottom: -1, imgWidth: 35, rotate: 0 },
        mobile: { centerX: 22, liftBottom: 1, imgWidth: 50, rotate: 0 },
      },
      {
        id: 'dn-dal',
        name: 'Dal Tadka',
        src: '/food/opt/dal-tadka-bowl.webp',
        alt: 'Yellow dal tadka garnished with chopped coriander in a steel katori',
        kind: 'bowl',
        bottomPadRatio: 0.282,
        visibleWidthRatio: 0.429,
        opaqueCenterXPct: 49.8,
        clipPath: 'inset(26% 24% 26% 24%)',
        zIndex: 33,
        parallaxDepth: 1.15,
        dropDelay: 0.24,
        desktop: { centerX: 80, liftBottom: -1, imgWidth: 35, rotate: 0 },
        mobile: { centerX: 79, liftBottom: 1, imgWidth: 50, rotate: 0 },
      },
    ],
  },
};

/**
 * Fixed sample dataset shown ONLY when the user turns "Demo data" ON.
 * Never saved to localStorage and never mixed with real browser ratings.
 * Intentionally covers:
 *  - Ground Floor: clear best (Breakfast) & worst (Dinner)
 *  - 1st Floor: clear best (Lunch) & worst (Breakfast)
 *  - 2nd Floor: tied meals -> never ranks ties as best or worst
 *  - 3rd Floor: only 3 ratings (< MIN_RATINGS = 5) -> shows "Not enough ratings yet (3 of 5)"
 *  - 4th Floor: clear best (Dinner) & worst (Breakfast)
 */
function buildSampleRatings(): RatingRecord[] {
  const rows: Array<[string, MealId, number, string, string]> = [
    // Ground Floor (16 votes)
    ['floor-0', 'breakfast', 5, 'Crisp dosa first thing.', '2026-12-21'],
    ['floor-0', 'breakfast', 4, 'Fresh chutney refill.', '2026-12-22'],
    ['floor-0', 'breakfast', 5, 'Upma with cashews.', '2026-12-23'],
    ['floor-0', 'breakfast', 5, 'Hot sambar.', '2026-12-24'],
    ['floor-0', 'breakfast', 4, 'Fast counter.', '2026-12-25'],
    ['floor-0', 'lunch', 4, 'Solid chole bhature.', '2026-12-21'],
    ['floor-0', 'lunch', 4, 'Cold chaas.', '2026-12-22'],
    ['floor-0', 'lunch', 5, 'Gulab jamun bonus.', '2026-12-23'],
    ['floor-0', 'lunch', 4, 'Hot rotis.', '2026-12-24'],
    ['floor-0', 'lunch', 4, 'Good dal tadka.', '2026-12-25'],
    ['floor-0', 'lunch', 4, 'Full thali.', '2026-12-26'],
    ['floor-0', 'dinner', 3, 'Slightly cold paratha.', '2026-12-21'],
    ['floor-0', 'dinner', 3, 'Sabzi was salty.', '2026-12-22'],
    ['floor-0', 'dinner', 2, 'Long queue.', '2026-12-23'],
    ['floor-0', 'dinner', 4, 'Better curd tonight.', '2026-12-24'],
    ['floor-0', 'dinner', 3, 'Average overall.', '2026-12-25'],

    // 1st Floor (15 votes)
    ['floor-1', 'breakfast', 3, 'Poha was dry.', '2026-12-21'],
    ['floor-1', 'breakfast', 4, 'Decent idli.', '2026-12-22'],
    ['floor-1', 'breakfast', 3, 'Chutney finished early.', '2026-12-23'],
    ['floor-1', 'breakfast', 4, 'Good omelette.', '2026-12-24'],
    ['floor-1', 'breakfast', 4, 'Warm dosa.', '2026-12-25'],
    ['floor-1', 'lunch', 5, 'Best paneer this week.', '2026-12-21'],
    ['floor-1', 'lunch', 5, 'Crispy bhature.', '2026-12-22'],
    ['floor-1', 'lunch', 5, 'Great chaas.', '2026-12-23'],
    ['floor-1', 'lunch', 4, 'Tasty dal.', '2026-12-24'],
    ['floor-1', 'lunch', 5, 'Fresh salad.', '2026-12-25'],
    ['floor-1', 'dinner', 4, 'Soft parathas.', '2026-12-21'],
    ['floor-1', 'dinner', 4, 'Good pickle.', '2026-12-22'],
    ['floor-1', 'dinner', 4, 'Warm dal fry.', '2026-12-23'],
    ['floor-1', 'dinner', 4, 'Consistent.', '2026-12-24'],
    ['floor-1', 'dinner', 4, 'Quick refill.', '2026-12-25'],

    // 2nd Floor (15 votes — all 3 meals tied at 4.0!)
    ['floor-2', 'breakfast', 4, 'Balanced morning.', '2026-12-21'],
    ['floor-2', 'breakfast', 4, 'Clean plates.', '2026-12-22'],
    ['floor-2', 'breakfast', 4, 'Solid sambar.', '2026-12-23'],
    ['floor-2', 'breakfast', 4, 'Good poha.', '2026-12-24'],
    ['floor-2', 'breakfast', 4, 'Hot upma.', '2026-12-25'],
    ['floor-2', 'lunch', 4, 'Fair portions.', '2026-12-21'],
    ['floor-2', 'lunch', 4, 'Nice roti.', '2026-12-22'],
    ['floor-2', 'lunch', 4, 'Cold buttermilk.', '2026-12-23'],
    ['floor-2', 'lunch', 4, 'Fresh rice.', '2026-12-24'],
    ['floor-2', 'lunch', 4, 'Decent sabzi.', '2026-12-25'],
    ['floor-2', 'dinner', 4, 'Comfort meal.', '2026-12-21'],
    ['floor-2', 'dinner', 4, 'Hot dal.', '2026-12-22'],
    ['floor-2', 'dinner', 4, 'Good curd.', '2026-12-23'],
    ['floor-2', 'dinner', 4, 'Fast line.', '2026-12-24'],
    ['floor-2', 'dinner', 4, 'Steady quality.', '2026-12-25'],

    // 3rd Floor (only 3 votes -> below MIN_RATINGS = 5!)
    ['floor-3', 'breakfast', 5, 'Crisp dosa.', '2026-12-23'],
    ['floor-3', 'lunch', 3, 'Salty curry.', '2026-12-24'],
    ['floor-3', 'dinner', 4, 'Good paratha.', '2026-12-25'],

    // 4th Floor (16 votes — Dinner best, Breakfast worst)
    ['floor-4', 'breakfast', 3, 'Idli was dense.', '2026-12-21'],
    ['floor-4', 'breakfast', 3, 'Cold toast.', '2026-12-22'],
    ['floor-4', 'breakfast', 4, 'Better poha.', '2026-12-23'],
    ['floor-4', 'breakfast', 3, 'Late refill.', '2026-12-24'],
    ['floor-4', 'breakfast', 3, 'Average morning.', '2026-12-25'],
    ['floor-4', 'lunch', 4, 'Hot bhature.', '2026-12-21'],
    ['floor-4', 'lunch', 5, 'Paneer was rich.', '2026-12-22'],
    ['floor-4', 'lunch', 4, 'Good chaas.', '2026-12-23'],
    ['floor-4', 'lunch', 5, 'Nice dal tadka.', '2026-12-24'],
    ['floor-4', 'lunch', 4, 'Full plate.', '2026-12-25'],
    ['floor-4', 'dinner', 5, 'Hot stuffed paratha.', '2026-12-21'],
    ['floor-4', 'dinner', 5, 'Best curd and pickle.', '2026-12-22'],
    ['floor-4', 'dinner', 4, 'Quick service.', '2026-12-23'],
    ['floor-4', 'dinner', 5, 'Fresh roti batch.', '2026-12-24'],
    ['floor-4', 'dinner', 5, 'Gulab jamun left!', '2026-12-25'],
    ['floor-4', 'dinner', 4, 'Comforting.', '2026-12-26'],
  ];

  return rows.map(([floorId, mealId, score, note, dateIso], idx) => ({
    id: `sample-${idx + 1}`,
    dateIso,
    mealId,
    floorId,
    score,
    note,
    updatedAt: `${dateIso}T12:00:00Z`,
  }));
}

export const SAMPLE_RATINGS: RatingRecord[] = buildSampleRatings();

export interface DayBookFoodRef {
  src: string;
  alt: string;
  clipPath: string;
}

export interface DayBookTheme {
  dayId: DayId;
  leftBg: string;
  leftEdge: string;
  headlineColor: string;
  starburstColor: string;
  taglineColor: string;
  tagline: string;
  heroDishName: string;
  heroFood: DayBookFoodRef;
  mealThumbs: Record<MealId, DayBookFoodRef>;
}

const FOOD_REFS = {
  poha: {
    src: '/food/opt/poha-plate.webp',
    alt: 'Poha with peanuts and sev on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  idli: {
    src: '/food/opt/idli-sambar-chutney.webp',
    alt: 'Steamed idlis with sambar and coconut chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  upma: {
    src: '/food/opt/upma-chutney-plate.webp',
    alt: 'Upma with cashews and red chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  omelette: {
    src: '/food/opt/omelette-bread-plate.webp',
    alt: 'Masala omelette with butter and jam toast on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  dosa: {
    src: '/food/opt/masala-dosa-plate.webp',
    alt: 'Golden masala dosa with sambar and chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  chole: {
    src: '/food/opt/chole-bhature-plate.webp',
    alt: 'Chole bhature with onion and pickle on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  paratha: {
    src: '/food/opt/stuffed-paratha-plate.webp',
    alt: 'Stuffed parathas with curd and pickle on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  thali: {
    src: '/food/opt/indian-veg-thali.webp',
    alt: 'Full Indian vegetarian thali on a divided steel plate',
    clipPath: PLATE_CORNER_CLIP,
  },
  dal: {
    src: '/food/opt/dal-tadka-bowl.webp',
    alt: 'Yellow dal tadka in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
  },
  sabzi: {
    src: '/food/opt/mixed-veg-sabzi-bowl.webp',
    alt: 'Mixed vegetable sabzi in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
  },
} as const;

export const DAY_BOOK_THEMES: Record<DayId, DayBookTheme> = {
  mon: {
    dayId: 'mon',
    leftBg: '#EC9A7E',
    leftEdge: '#C72B17',
    headlineColor: '#66110E',
    starburstColor: '#FBE7C2',
    taglineColor: '#4A0F12',
    tagline: 'Light morning poha, steel thali lunch, warm parathas at dusk.',
    heroDishName: 'Poha with Sev',
    heroFood: FOOD_REFS.poha,
    mealThumbs: { breakfast: FOOD_REFS.poha, lunch: FOOD_REFS.dal, dinner: FOOD_REFS.paratha },
  },
  tue: {
    dayId: 'tue',
    leftBg: '#E39A0B',
    leftEdge: '#9E6103',
    headlineColor: '#4A0F12',
    starburstColor: '#FBE7C2',
    taglineColor: '#4A0F12',
    tagline: 'Steamed idlis at dawn, puffed bhature at noon, paneer thali tonight.',
    heroDishName: 'Chole Bhature',
    heroFood: FOOD_REFS.chole,
    mealThumbs: { breakfast: FOOD_REFS.idli, lunch: FOOD_REFS.chole, dinner: FOOD_REFS.thali },
  },
  wed: {
    dayId: 'wed',
    leftBg: '#2A8963',
    leftEdge: '#0D4D32',
    headlineColor: '#FBE7C2',
    starburstColor: '#F1C65D',
    taglineColor: '#FBE7C2',
    tagline: 'Cashew upma, full midday dal-sabzi thali, crisp masala dosa dinner.',
    heroDishName: 'Masala Dosa',
    heroFood: FOOD_REFS.dosa,
    mealThumbs: { breakfast: FOOD_REFS.upma, lunch: FOOD_REFS.thali, dinner: FOOD_REFS.dosa },
  },
  thu: {
    dayId: 'thu',
    leftBg: '#27779E',
    leftEdge: '#0E3F58',
    headlineColor: '#FBE7C2',
    starburstColor: '#F4CE79',
    taglineColor: '#FBE7C2',
    tagline: 'Omelette and toast, comforting jeera rice sabzi, bhature after dark.',
    heroDishName: 'Omelette & Toast',
    heroFood: FOOD_REFS.omelette,
    mealThumbs: { breakfast: FOOD_REFS.omelette, lunch: FOOD_REFS.sabzi, dinner: FOOD_REFS.chole },
  },
  fri: {
    dayId: 'fri',
    leftBg: '#CF412B',
    leftEdge: '#7D150A',
    headlineColor: '#FBE7C2',
    starburstColor: '#F6CC68',
    taglineColor: '#FBE7C2',
    tagline: 'Tiffin-hall classics all morning, big thali lunch, parathas to close.',
    heroDishName: 'Idli Sambar',
    heroFood: FOOD_REFS.idli,
    mealThumbs: { breakfast: FOOD_REFS.dosa, lunch: FOOD_REFS.chole, dinner: FOOD_REFS.paratha },
  },
  sat: {
    dayId: 'sat',
    leftBg: '#D88B38',
    leftEdge: '#8D4908',
    headlineColor: '#4A0F12',
    starburstColor: '#FBE7C2',
    taglineColor: '#4A0F12',
    tagline: 'Weekend stuffed parathas, bhature lunch, gulab jamun thali night.',
    heroDishName: 'Stuffed Paratha',
    heroFood: FOOD_REFS.paratha,
    mealThumbs: { breakfast: FOOD_REFS.paratha, lunch: FOOD_REFS.chole, dinner: FOOD_REFS.thali },
  },
  sun: {
    dayId: 'sun',
    leftBg: '#9B3A50',
    leftEdge: '#541624',
    headlineColor: '#FBE7C2',
    starburstColor: '#F1C65D',
    taglineColor: '#FBE7C2',
    tagline: 'Sunday special thali at noon, golden dosa start, easy paratha dinner.',
    heroDishName: 'Special Veg Thali',
    heroFood: FOOD_REFS.thali,
    mealThumbs: { breakfast: FOOD_REFS.dosa, lunch: FOOD_REFS.thali, dinner: FOOD_REFS.paratha },
  },
};


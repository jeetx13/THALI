export type MealId = 'breakfast' | 'lunch' | 'dinner';

export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface FloorInfo {
  id: string;
  label: string;
  shortLabel: string;
  wing: string;
}

export interface ItemPlacement {
  /** Horizontal center position as percentage of stage width (0-100) */
  centerX: number;
  /** Offset of the item's visual base above the stage floor line (in % of stage height) */
  liftBottom: number;
  /** Raw image width as percentage of stage width */
  imgWidth: number;
  /** Optional slight rotation in degrees */
  rotate?: number;
}

export interface FoodLayerItem {
  id: string;
  name: string;
  src: string;
  alt: string;
  kind: 'plate' | 'bowl' | 'glass';
  /** Percentage of raw PNG height that is transparent padding below the object base */
  bottomPadRatio: number;
  /** Percentage of raw PNG width occupied by opaque food (used to size contact shadow) */
  visibleWidthRatio: number;
  /** Horizontal center of opaque object inside the PNG (0-100%) */
  opaqueCenterXPct: number;
  /** Optional inset clip-path to trim low-alpha corner watermark specks on bowls/glasses */
  clipPath?: string;
  zIndex: number;
  /** Subtle parallax multiplier for mouse movement (0 = static, negative = counter-shift) */
  parallaxDepth: number;
  /** Entry stagger delay inside the drop animation (seconds) */
  dropDelay: number;
  desktop: ItemPlacement;
  mobile: ItemPlacement;
}

export interface MealConfig {
  id: MealId;
  label: string;
  /** Giant display word rendered behind the food on desktop */
  desktopTitle: string;
  /** Stacked display lines rendered behind the food on phone screens */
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
  /** Concise single-line dish summary shown under the big time */
  tagline: string;
  dishes: string[];
  /** Composed transparent PNG cut-outs layered front-to-back */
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

export interface RatingEntry {
  id: string;
  mealId: MealId;
  floorId: string;
  score: number; // 1..5
  note: string;
  createdAt: string;
}

export const RATING_WALL_COLOR = '#12704A';
export const CREAM = '#FBE7C2';
export const INK = '#4A0F12';

export const MEAL_ORDER: MealId[] = ['breakfast', 'lunch', 'dinner'];

export const FLOORS: FloorInfo[] = [
  { id: 'floor-0', label: 'Ground Floor', shortLabel: 'G', wing: 'East Block' },
  { id: 'floor-1', label: '1st Floor', shortLabel: '1F', wing: 'Main Wing' },
  { id: 'floor-2', label: '2nd Floor', shortLabel: '2F', wing: 'Main Wing' },
  { id: 'floor-3', label: '3rd Floor', shortLabel: '3F', wing: 'North Wing' },
  { id: 'floor-4', label: '4th Floor', shortLabel: '4F', wing: 'Terrace Wing' },
];

/**
 * Weekly hostel mess schedule. All views (hero, weekly menu slip) read from this single source.
 */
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

const PLATE_CORNER_CLIP =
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
    tagline: 'Masala dosa, idli sambar, poha, upma and omelette.',
    dishes: ['Masala Dosa', 'Idli Sambar', 'Poha with Sev', 'Upma & Chutney', 'Masala Omelette'],
    items: [
      {
        id: 'bf-idli',
        name: 'Idli Sambar & Chutney',
        src: '/food/idli-sambar-chutney.png',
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
        src: '/food/poha-plate.png',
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
        src: '/food/upma-chutney-plate.png',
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
        src: '/food/omelette-bread-plate.png',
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
        src: '/food/masala-dosa-plate.png',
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
    tagline: 'Veg thali, chole bhature, dal tadka, sabzi and chaas.',
    dishes: ['Veg Thali', 'Chole Bhature', 'Dal Tadka', 'Mixed Veg Sabzi', 'Masala Chaas'],
    items: [
      {
        id: 'ln-chole',
        name: 'Chole Bhature',
        src: '/food/chole-bhature-plate.png',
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
        src: '/food/masala-chaas-glass.png',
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
        src: '/food/indian-veg-thali.png',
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
        src: '/food/dal-tadka-bowl.png',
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
        src: '/food/mixed-veg-sabzi-bowl.png',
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
    tagline: 'Stuffed parathas, veg thali, dal tadka, sabzi and chaas.',
    dishes: ['Stuffed Paratha', 'Veg Thali', 'Dal Tadka', 'Mixed Veg Sabzi', 'Masala Chaas'],
    items: [
      {
        id: 'dn-thali',
        name: 'Indian Veg Thali',
        src: '/food/indian-veg-thali.png',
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
        src: '/food/masala-chaas-glass.png',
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
        src: '/food/stuffed-paratha-plate.png',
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
        src: '/food/mixed-veg-sabzi-bowl.png',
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
        src: '/food/dal-tadka-bowl.png',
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

export const INITIAL_RATINGS: RatingEntry[] = [
  { id: 'r1', mealId: 'breakfast', floorId: 'floor-0', score: 4, note: 'Dosa was crisp at 7:45.', createdAt: '2026-12-25T08:00:00Z' },
  { id: 'r2', mealId: 'breakfast', floorId: 'floor-1', score: 5, note: 'Sambar actually tasted fresh today.', createdAt: '2026-12-25T08:15:00Z' },
  { id: 'r3', mealId: 'breakfast', floorId: 'floor-2', score: 4, note: 'Good poha, chutney ran out once.', createdAt: '2026-12-25T08:40:00Z' },
  { id: 'r4', mealId: 'breakfast', floorId: 'floor-3', score: 5, note: 'Upma with cashews hit the spot.', createdAt: '2026-12-25T09:00:00Z' },
  { id: 'r5', mealId: 'breakfast', floorId: 'floor-4', score: 4, note: 'Omelette queue moved fast.', createdAt: '2026-12-25T09:10:00Z' },
  { id: 'r6', mealId: 'lunch', floorId: 'floor-0', score: 5, note: 'Best chole bhature this month.', createdAt: '2026-12-25T13:00:00Z' },
  { id: 'r7', mealId: 'lunch', floorId: 'floor-1', score: 4, note: 'Chaas was cold, dal was solid.', createdAt: '2026-12-25T13:20:00Z' },
  { id: 'r8', mealId: 'lunch', floorId: 'floor-2', score: 4, note: 'Gulab jamun saved the day.', createdAt: '2026-12-25T13:35:00Z' },
  { id: 'r9', mealId: 'lunch', floorId: 'floor-3', score: 3, note: 'Slightly salty sabzi, great paneer.', createdAt: '2026-12-25T13:55:00Z' },
  { id: 'r10', mealId: 'lunch', floorId: 'floor-4', score: 5, note: 'Hot rotis straight off the tawa.', createdAt: '2026-12-25T14:05:00Z' },
  { id: 'r11', mealId: 'dinner', floorId: 'floor-0', score: 4, note: 'Parathas stayed soft.', createdAt: '2026-12-24T20:20:00Z' },
  { id: 'r12', mealId: 'dinner', floorId: 'floor-1', score: 4, note: 'Good dal tadka with extra tadka.', createdAt: '2026-12-24T20:40:00Z' },
  { id: 'r13', mealId: 'dinner', floorId: 'floor-2', score: 5, note: 'Proper hostel comfort dinner.', createdAt: '2026-12-24T20:55:00Z' },
  { id: 'r14', mealId: 'dinner', floorId: 'floor-3', score: 4, note: 'Curd and pickle were spot on.', createdAt: '2026-12-24T21:10:00Z' },
  { id: 'r15', mealId: 'dinner', floorId: 'floor-4', score: 4, note: 'Fast refill on the veg sabzi.', createdAt: '2026-12-24T21:25:00Z' },
];

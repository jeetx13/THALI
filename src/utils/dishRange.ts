import {
  MEALS,
  PLATE_CORNER_CLIP,
  WEEKLY_MENU,
  type MealId,
} from '../data/menu';

export interface DishPhotoRef {
  src: string;
  alt: string;
  clipPath?: string;
  kind: 'plate' | 'bowl' | 'glass';
  /** True only for the 11 original cut-outs that have wide transparent padding and a corner mark. */
  padded?: boolean;
}

export interface RangeCardPalette {
  bg: string;
  titleColor: string;
  mutedColor: string;
  badgeBg: string;
  badgeText: string;
  dayTagBg: string;
  dayTagText: string;
}

export interface UniqueMealDish {
  key: string;
  name: string;
  days: string[]; // short day names, e.g. ['Mon', 'Thu']
  daysLabel: string; // e.g. 'Mon · Thu'
  photo: DishPhotoRef | null;
  code: string;
  palette: RangeCardPalette;
}

export interface RangeTabTheme {
  id: MealId;
  label: string;
  wallColor: string;
  wallHighlight: string;
  wallDeep: string;
  tabActiveColor: string;
  tabInactiveColor: string;
  captionColor: string;
  logoColor: string;
  bentoVariant: 'breakfast-left-tall' | 'lunch-framed-center' | 'dinner-split-top';
}

export const RANGE_TAB_THEMES: Record<MealId, RangeTabTheme> = {
  breakfast: {
    id: 'breakfast',
    label: 'Breakfast',
    wallColor: '#E39A0B',
    wallHighlight: '#F5BC38',
    wallDeep: '#AD6903',
    tabActiveColor: '#4A0F12',
    tabInactiveColor: 'rgba(74, 15, 18, 0.72)',
    captionColor: '#4A0F12',
    logoColor: '#4A0F12',
    bentoVariant: 'breakfast-left-tall',
  },
  lunch: {
    id: 'lunch',
    label: 'Lunch',
    wallColor: '#BF2413',
    wallHighlight: '#DC3B24',
    wallDeep: '#7D1209',
    tabActiveColor: '#FBE7C2',
    tabInactiveColor: 'rgba(251, 231, 194, 0.76)',
    captionColor: '#FBE7C2',
    logoColor: '#FBE7C2',
    bentoVariant: 'lunch-framed-center',
  },
  dinner: {
    id: 'dinner',
    label: 'Dinner',
    wallColor: '#17668C',
    wallHighlight: '#2785B2',
    wallDeep: '#0D3F59',
    tabActiveColor: '#FBE7C2',
    tabInactiveColor: 'rgba(251, 231, 194, 0.76)',
    captionColor: '#FBE7C2',
    logoColor: '#FBE7C2',
    bentoVariant: 'dinner-split-top',
  },
};

/** Exact verified existing WebP files in /public/food/opt/ covering every dish in WEEKLY_MENU */
const DISH_PHOTO_MAP: Record<string, DishPhotoRef> = {
  // Original 11 mappings (kept intact; padded=true preserves corner clip & padding compensation)
  poha: {
    src: '/food/opt/poha-plate.webp',
    alt: 'Yellow poha topped with peanuts, sev, and coriander on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },
  idli: {
    src: '/food/opt/idli-sambar-chutney.webp',
    alt: 'Steamed idlis with sambar and coconut chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },
  upma: {
    src: '/food/opt/upma-chutney-plate.webp',
    alt: 'Semolina upma with cashews and red chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },
  dosa: {
    src: '/food/opt/masala-dosa-plate.webp',
    alt: 'Golden masala dosa with sambar and coconut chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },
  omelette: {
    src: '/food/opt/omelette-bread-plate.webp',
    alt: 'Folded masala omelette with butter and jam toast on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },
  'aloo paratha': {
    src: '/food/opt/stuffed-paratha-plate.webp',
    alt: 'Two stuffed parathas with curd and mixed pickle on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },
  'chole bhature': {
    src: '/food/opt/chole-bhature-plate.webp',
    alt: 'Chole bhature with onions, green chili, lemon, and pickle on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },
  'yellow dal': {
    src: '/food/opt/dal-tadka-bowl.webp',
    alt: 'Yellow dal tadka garnished with coriander in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    kind: 'bowl',
    padded: true,
  },
  'mix veg': {
    src: '/food/opt/mixed-veg-sabzi-bowl.webp',
    alt: 'Mixed vegetable sabzi in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    kind: 'bowl',
    padded: true,
  },
  chaas: {
    src: '/food/opt/masala-chaas-glass.webp',
    alt: 'Chilled spiced buttermilk in a steel tumbler',
    clipPath: 'inset(14% 30% 28% 30%)',
    kind: 'glass',
    padded: true,
  },
  'special thali': {
    src: '/food/opt/indian-veg-thali.webp',
    alt: 'Special Indian vegetarian thali on a divided steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
    padded: true,
  },

  // Shared mappings requested explicitly
  dal: {
    src: '/food/opt/dal-tadka-bowl.webp',
    alt: 'Yellow dal garnished with coriander in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    kind: 'bowl',
    padded: true,
  },
  'dal fry': {
    src: '/food/opt/dal-tadka-bowl.webp',
    alt: 'Dal fry garnished with coriander in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    kind: 'bowl',
    padded: true,
  },
  'steamed rice': {
    src: '/food/opt/rice.webp',
    alt: 'Steamed white rice in a steel katori',
    kind: 'bowl',
  },
  'tea/coffee': {
    src: '/food/opt/tea.webp',
    alt: 'Hot tea in a steel cup and saucer',
    kind: 'glass',
  },
  paneer: {
    src: '/food/opt/paneer-butter-masala.webp',
    alt: 'Paneer curry in a steel katori',
    kind: 'bowl',
  },
  chole: {
    src: '/food/opt/chana-masala.webp',
    alt: 'Spiced chickpea curry in a steel katori',
    kind: 'bowl',
  },
  chutney: {
    src: '/food/opt/coconut-chutney.webp',
    alt: 'Fresh coconut chutney in a steel katori',
    kind: 'bowl',
  },
  sweet: {
    src: '/food/opt/gulab-jamun.webp',
    alt: 'Gulab jamun sweet in a steel katori',
    kind: 'bowl',
  },
  'aloo fry': {
    src: '/food/opt/aloo-jeera.webp',
    alt: 'Spiced fried potatoes in a steel katori',
    kind: 'bowl',
  },

  // New dish-specific WebP files (tightly cropped, no clipPath or zoom needed)
  'aloo gobhi': {
    src: '/food/opt/aloo-gobhi.webp',
    alt: 'Aloo gobhi in a steel katori',
    kind: 'bowl',
  },
  'aloo jeera': {
    src: '/food/opt/aloo-jeera.webp',
    alt: 'Aloo jeera in a steel katori',
    kind: 'bowl',
  },
  'aloo matar': {
    src: '/food/opt/aloo-matar.webp',
    alt: 'Aloo matar in a steel katori',
    kind: 'bowl',
  },
  banana: {
    src: '/food/opt/banana.webp',
    alt: 'Fresh ripe bananas on a steel plate',
    kind: 'plate',
  },
  'bhindi fry': {
    src: '/food/opt/bhindi-fry.webp',
    alt: 'Bhindi fry in a steel katori',
    kind: 'bowl',
  },
  'boiled egg/sprouts': {
    src: '/food/opt/boiled-egg-sprouts.webp',
    alt: 'Boiled eggs and sprouts on a steel plate',
    kind: 'plate',
  },
  'boondi raita': {
    src: '/food/opt/boondi-raita.webp',
    alt: 'Boondi raita in a steel katori',
    kind: 'bowl',
  },
  'bread butter/jam': {
    src: '/food/opt/bread-butter-jam.webp',
    alt: 'Bread with butter and jam on a steel plate',
    kind: 'plate',
  },
  'cabbage sabzi': {
    src: '/food/opt/cabbage-sabzi.webp',
    alt: 'Cabbage sabzi in a steel katori',
    kind: 'bowl',
  },
  'chana masala': {
    src: '/food/opt/chana-masala.webp',
    alt: 'Chana masala in a steel katori',
    kind: 'bowl',
  },
  'coconut chutney': {
    src: '/food/opt/coconut-chutney.webp',
    alt: 'Coconut chutney in a steel katori',
    kind: 'bowl',
  },
  coffee: {
    src: '/food/opt/coffee.webp',
    alt: 'Hot coffee in a steel cup and saucer',
    kind: 'glass',
  },
  curd: {
    src: '/food/opt/curd.webp',
    alt: 'Fresh curd in a steel katori',
    kind: 'bowl',
  },
  'dal makhani': {
    src: '/food/opt/dal-makhani.webp',
    alt: 'Dal makhani with cream in a steel katori',
    kind: 'bowl',
  },
  'gulab jamun': {
    src: '/food/opt/gulab-jamun.webp',
    alt: 'Gulab jamun in syrup in a steel katori',
    kind: 'bowl',
  },
  'ice cream': {
    src: '/food/opt/ice-cream.webp',
    alt: 'Ice cream scoop in a steel bowl',
    kind: 'bowl',
  },
  'jeera rice': {
    src: '/food/opt/jeera-rice.webp',
    alt: 'Jeera rice in a steel katori',
    kind: 'bowl',
  },
  kadhi: {
    src: '/food/opt/kadhi.webp',
    alt: 'Yellow kadhi in a steel katori',
    kind: 'bowl',
  },
  'kadhi pakora': {
    src: '/food/opt/kadhi-pakora.webp',
    alt: 'Kadhi pakora in a steel katori',
    kind: 'bowl',
  },
  kheer: {
    src: '/food/opt/kheer.webp',
    alt: 'Rice kheer in a steel katori',
    kind: 'bowl',
  },
  khichdi: {
    src: '/food/opt/khichdi.webp',
    alt: 'Comforting khichdi in a steel katori',
    kind: 'bowl',
  },
  lassi: {
    src: '/food/opt/lassi.webp',
    alt: 'Sweet lassi garnished with pistachio in a steel glass',
    kind: 'glass',
  },
  'paneer butter masala': {
    src: '/food/opt/paneer-butter-masala.webp',
    alt: 'Paneer butter masala in a steel katori',
    kind: 'bowl',
  },
  papad: {
    src: '/food/opt/papad.webp',
    alt: 'Crisp roasted papad on a steel plate',
    kind: 'plate',
  },
  'pav bhaji': {
    src: '/food/opt/pav-bhaji.webp',
    alt: 'Pav bhaji with buttered pav on a steel plate',
    kind: 'plate',
  },
  pickle: {
    src: '/food/opt/pickle.webp',
    alt: 'Indian mixed pickle in a steel katori',
    kind: 'bowl',
  },
  pulao: {
    src: '/food/opt/pulao.webp',
    alt: 'Vegetable pulao in a steel katori',
    kind: 'bowl',
  },
  puri: {
    src: '/food/opt/puri.webp',
    alt: 'Puffed golden puris on a steel plate',
    kind: 'plate',
  },
  raita: {
    src: '/food/opt/raita.webp',
    alt: 'Chilled raita in a steel katori',
    kind: 'bowl',
  },
  rajma: {
    src: '/food/opt/rajma.webp',
    alt: 'Rajma curry in a steel katori',
    kind: 'bowl',
  },
  rice: {
    src: '/food/opt/rice.webp',
    alt: 'Steamed white rice in a steel katori',
    kind: 'bowl',
  },
  roti: {
    src: '/food/opt/roti.webp',
    alt: 'Warm rotis on a steel plate',
    kind: 'plate',
  },
  salad: {
    src: '/food/opt/salad.webp',
    alt: 'Fresh sliced salad on a steel plate',
    kind: 'plate',
  },
  salan: {
    src: '/food/opt/salan.webp',
    alt: 'Mirchi ka salan in a steel katori',
    kind: 'bowl',
  },
  sambar: {
    src: '/food/opt/sambar.webp',
    alt: 'Hot sambar in a steel katori',
    kind: 'bowl',
  },
  'sambar rice': {
    src: '/food/opt/sambar-rice.webp',
    alt: 'Sambar rice in a steel katori',
    kind: 'bowl',
  },
  sev: {
    src: '/food/opt/sev.webp',
    alt: 'Crisp sev in a steel katori',
    kind: 'bowl',
  },
  tea: {
    src: '/food/opt/tea.webp',
    alt: 'Hot tea in a steel cup and saucer',
    kind: 'glass',
  },
  'veg biryani': {
    src: '/food/opt/veg-biryani.webp',
    alt: 'Vegetable biryani in a steel katori',
    kind: 'bowl',
  },
  'veg kofta': {
    src: '/food/opt/veg-kofta.webp',
    alt: 'Veg kofta curry in a steel katori',
    kind: 'bowl',
  },
};

export function getDishPhotoRef(dishName: string): DishPhotoRef | null {
  return DISH_PHOTO_MAP[dishName.trim().toLowerCase()] ?? null;
}

const PALETTES: Record<MealId, RangeCardPalette[]> = {
  breakfast: [
    {
      bg: '#FFF6E6',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.72)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.09)',
      dayTagText: '#4A0F12',
    },
    {
      bg: '#BF2413',
      titleColor: '#FBE7C2',
      mutedColor: 'rgba(251,231,194,0.82)',
      badgeBg: '#FBE7C2',
      badgeText: '#4A0F12',
      dayTagBg: 'rgba(251,231,194,0.16)',
      dayTagText: '#FBE7C2',
    },
    {
      bg: '#3B0F23',
      titleColor: '#FBE7C2',
      mutedColor: 'rgba(251,231,194,0.8)',
      badgeBg: '#FBE7C2',
      badgeText: '#3B0F23',
      dayTagBg: 'rgba(251,231,194,0.15)',
      dayTagText: '#FBE7C2',
    },
    {
      bg: '#FFF6E6',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.72)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.09)',
      dayTagText: '#4A0F12',
    },
    {
      bg: '#FCE19B',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.76)',
      badgeBg: '#4A0F12',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.1)',
      dayTagText: '#4A0F12',
    },
    {
      bg: '#D1E5A8',
      titleColor: '#253D12',
      mutedColor: 'rgba(37,61,18,0.78)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(37,61,18,0.1)',
      dayTagText: '#253D12',
    },
  ],
  lunch: [
    {
      bg: '#F8CFC4',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.76)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.1)',
      dayTagText: '#4A0F12',
    },
    {
      bg: '#FFF6E6',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.72)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.09)',
      dayTagText: '#4A0F12',
    },
    {
      bg: '#F2B10F',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.78)',
      badgeBg: '#FFF6E6',
      badgeText: '#4A0F12',
      dayTagBg: 'rgba(74,15,18,0.1)',
      dayTagText: '#4A0F12',
    },
    {
      bg: '#FFF6E6',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.72)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.09)',
      dayTagText: '#4A0F12',
    },
    {
      bg: '#3B0F23',
      titleColor: '#FBE7C2',
      mutedColor: 'rgba(251,231,194,0.8)',
      badgeBg: '#FBE7C2',
      badgeText: '#3B0F23',
      dayTagBg: 'rgba(251,231,194,0.15)',
      dayTagText: '#FBE7C2',
    },
    {
      bg: '#FFF6E6',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.72)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.09)',
      dayTagText: '#4A0F12',
    },
  ],
  dinner: [
    {
      bg: '#FFF6E6',
      titleColor: '#123A52',
      mutedColor: 'rgba(18,58,82,0.74)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(18,58,82,0.09)',
      dayTagText: '#123A52',
    },
    {
      bg: '#BF2413',
      titleColor: '#FBE7C2',
      mutedColor: 'rgba(251,231,194,0.84)',
      badgeBg: '#FBE7C2',
      badgeText: '#4A0F12',
      dayTagBg: 'rgba(251,231,194,0.16)',
      dayTagText: '#FBE7C2',
    },
    {
      bg: '#FFF6E6',
      titleColor: '#123A52',
      mutedColor: 'rgba(18,58,82,0.74)',
      badgeBg: '#17668C',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(18,58,82,0.09)',
      dayTagText: '#123A52',
    },
    {
      bg: '#3B0F23',
      titleColor: '#FBE7C2',
      mutedColor: 'rgba(251,231,194,0.8)',
      badgeBg: '#FBE7C2',
      badgeText: '#3B0F23',
      dayTagBg: 'rgba(251,231,194,0.15)',
      dayTagText: '#FBE7C2',
    },
    {
      bg: '#D3E7AD',
      titleColor: '#1F3A14',
      mutedColor: 'rgba(31,58,20,0.78)',
      badgeBg: '#BF2413',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(31,58,20,0.1)',
      dayTagText: '#1F3A14',
    },
    {
      bg: '#FCE29B',
      titleColor: '#4A0F12',
      mutedColor: 'rgba(74,15,18,0.76)',
      badgeBg: '#17668C',
      badgeText: '#FBE7C2',
      dayTagBg: 'rgba(74,15,18,0.1)',
      dayTagText: '#4A0F12',
    },
  ],
};

/**
 * Extracts every unique dish for a meal from WEEKLY_MENU strictly once,
 * combining the exact days it is served and attaching an existing transparent PNG if one exists.
 * Photo-backed dishes are sorted first so the primary bento showcase slots always look rich.
 */
export function getUniqueDishesForMeal(mealId: MealId): UniqueMealDish[] {
  const byKey = new Map<string, { name: string; days: string[]; firstIdx: number }>();

  WEEKLY_MENU.forEach((day, dayIdx) => {
    const list = day[mealId];
    for (const rawName of list) {
      const name = rawName.trim();
      const key = name.toLowerCase();
      const existing = byKey.get(key);
      if (existing) {
        if (!existing.days.includes(day.shortDay)) {
          existing.days.push(day.shortDay);
        }
      } else {
        byKey.set(key, {
          name,
          days: [day.shortDay],
          firstIdx: dayIdx,
        });
      }
    }
  });

  const entries = Array.from(byKey.entries()).map(([key, info]) => ({
    key,
    name: info.name,
    days: info.days,
    firstIdx: info.firstIdx,
    photo: DISH_PHOTO_MAP[key] ?? null,
  }));

  // Keep photo dishes first (stable by day count desc, then first appearance).
  // Shared photos are intentionally allowed across distinct dishes.
  entries.sort((a, b) => {
    const aHas = a.photo ? 1 : 0;
    const bHas = b.photo ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (a.days.length !== b.days.length) return b.days.length - a.days.length;
    return a.firstIdx - b.firstIdx;
  });

  const mealPalettes = PALETTES[mealId];
  return entries.map((entry, idx) => ({
    key: entry.key,
    name: entry.name,
    days: entry.days,
    daysLabel: entry.days.join(' · '),
    photo: entry.photo,
    code: String(idx + 1).padStart(2, '0'),
    palette: mealPalettes[idx % mealPalettes.length],
  }));
}

/** Picks 3 or 4 desktop columns so scrolled extra dishes always form balanced full rows. */
export function getExtraGridColumnCount(extraCount: number): 3 | 4 {
  if (extraCount > 0 && extraCount % 3 === 0 && extraCount % 4 !== 0) {
    return 3;
  }
  return 4;
}

export const MOBILE_RANGE_PAGE_SIZE = 6;

/** Splits a meal's unique dishes into fixed-size pages (default 6 per 2×3 mobile grid). */
export function paginateDishesForMobile<T>(
  dishes: T[],
  pageSize: number = MOBILE_RANGE_PAGE_SIZE,
): T[][] {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const pages: T[][] = [];
  for (let i = 0; i < dishes.length; i += safeSize) {
    pages.push(dishes.slice(i, i + safeSize));
  }
  return pages;
}

export function getMealTabThumbnail(mealId: MealId): DishPhotoRef {
  return {
    src: MEALS[mealId].heroStampSrc,
    alt: MEALS[mealId].heroStampAlt,
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  };
}

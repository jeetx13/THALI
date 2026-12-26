import {
  MEALS,
  PLATE_CORNER_CLIP,
  WEEKLY_MENU,
  type MealId,
} from '../data/menu';

export interface DishPhotoRef {
  src: string;
  alt: string;
  clipPath: string;
  kind: 'plate' | 'bowl' | 'glass';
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

/** Exact verified existing transparent PNGs in /public/food/ — zero fabricated or substituted photos */
const DISH_PHOTO_MAP: Record<string, DishPhotoRef> = {
  'masala dosa': {
    src: '/food/opt/masala-dosa-plate.webp',
    alt: 'Golden masala dosa with sambar and coconut chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'idli sambar': {
    src: '/food/opt/idli-sambar-chutney.webp',
    alt: 'Steamed idlis with sambar and coconut chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'poha with sev': {
    src: '/food/opt/poha-plate.webp',
    alt: 'Yellow poha topped with peanuts, sev, and coriander on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'upma with cashews': {
    src: '/food/opt/upma-chutney-plate.webp',
    alt: 'Semolina upma with cashews and red chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  upma: {
    src: '/food/opt/upma-chutney-plate.webp',
    alt: 'Semolina upma with cashews and red chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'masala omelette': {
    src: '/food/opt/omelette-bread-plate.webp',
    alt: 'Folded masala omelette with butter and jam toast on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'omelette & toast': {
    src: '/food/opt/omelette-bread-plate.webp',
    alt: 'Folded masala omelette with butter and jam toast on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'stuffed paratha': {
    src: '/food/opt/stuffed-paratha-plate.webp',
    alt: 'Two stuffed parathas with curd and mixed pickle on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'chole bhature': {
    src: '/food/opt/chole-bhature-plate.webp',
    alt: 'Chole bhature with onions, green chili, lemon, and pickle on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'dal tadka': {
    src: '/food/opt/dal-tadka-bowl.webp',
    alt: 'Yellow dal tadka garnished with coriander in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    kind: 'bowl',
  },
  'mixed veg sabzi': {
    src: '/food/opt/mixed-veg-sabzi-bowl.webp',
    alt: 'Mixed vegetable sabzi in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    kind: 'bowl',
  },
  'dry sabzi': {
    src: '/food/opt/mixed-veg-sabzi-bowl.webp',
    alt: 'Mixed vegetable sabzi in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    kind: 'bowl',
  },
  'masala chaas': {
    src: '/food/opt/masala-chaas-glass.webp',
    alt: 'Chilled spiced buttermilk in a steel tumbler',
    clipPath: 'inset(14% 30% 28% 30%)',
    kind: 'glass',
  },
  'veg thali': {
    src: '/food/opt/indian-veg-thali.webp',
    alt: 'Full Indian vegetarian thali on a divided steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
  'special veg thali': {
    src: '/food/opt/indian-veg-thali.webp',
    alt: 'Special Indian vegetarian thali on a divided steel plate',
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  },
};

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

  // Keep photo dishes first (stable by day count desc, then first appearance)
  entries.sort((a, b) => {
    const aHas = a.photo ? 1 : 0;
    const bHas = b.photo ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (a.days.length !== b.days.length) return b.days.length - a.days.length;
    return a.firstIdx - b.firstIdx;
  });

  // Never show the exact same PNG file twice within a single meal tab.
  const usedSrcs = new Set<string>();
  const deduped = entries.map((entry) => {
    if (!entry.photo) return entry;
    if (usedSrcs.has(entry.photo.src)) {
      return { ...entry, photo: null };
    }
    usedSrcs.add(entry.photo.src);
    return entry;
  });

  // Re-sort so unique photo cards stay ahead of typographic cards while keeping frequency order
  deduped.sort((a, b) => {
    const aHas = a.photo ? 1 : 0;
    const bHas = b.photo ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (a.days.length !== b.days.length) return b.days.length - a.days.length;
    return a.firstIdx - b.firstIdx;
  });

  const mealPalettes = PALETTES[mealId];
  return deduped.map((entry, idx) => ({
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

export function getMealTabThumbnail(mealId: MealId): DishPhotoRef {
  return {
    src: MEALS[mealId].heroStampSrc,
    alt: MEALS[mealId].heroStampAlt,
    clipPath: PLATE_CORNER_CLIP,
    kind: 'plate',
  };
}

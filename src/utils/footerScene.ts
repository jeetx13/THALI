import { MEALS, MEAL_ORDER, PLATE_CORNER_CLIP, type MealId } from '../data/menu';

export type FooterClusterId = 'left' | 'center' | 'right';

export interface FooterLinkItem {
  label: string;
  target: 'breakfast' | 'lunch' | 'dinner' | 'menu-book' | 'dish-range' | 'rate' | 'verdict';
}

export interface FooterCropBounds {
  opaqueLeftPct: number;
  opaqueRightPct: number;
  opaqueTopPct: number;
  opaqueBottomPct: number;
}

export interface FooterStageItem {
  id: string;
  cluster: FooterClusterId;
  row: 'back' | 'front';
  kind: 'plate' | 'bowl' | 'glass';
  label: string;
  /** Photo path inside /public/food/ (never modified) */
  photoSrc: string;
  photoAlt: string;
  clipPath: string;
  crop: FooterCropBounds;
  /** Horizontal center as % of the 16:9 stage width */
  centerXPct: number;
  /** Base rim vertical position measured from TOP of the 16:9 stage (70% - 80%) */
  baseTopPct: number;
  /** Visible opaque width as % of the 16:9 stage width (6% - 16%) */
  visibleWidthPct: number;
  /** True for mirrored repeat */
  mirror?: boolean;
  /** Include in compact phone subset */
  showOnMobile?: boolean;
  zIndex: number;
  /** Warm sunlight color-matching CSS filter */
  filter: string;
  /** Tight dark contact shadow under the base rim */
  contactShadow: {
    widthPctOfItem: number;
    heightPctOfStage: number;
    offsetXPct: number;
    offsetYPx: number;
    opacity: number;
  };
  /** Soft wider directional shadow falling RIGHT, matching the sunlit scene */
  rightShadow: {
    widthPctOfItem: number;
    heightPctOfStage: number;
    offsetXPct: number;
    offsetYPx: number;
    opacity: number;
  };
}

/** Exact static backdrop image inside /public/food/ (1344x756, exact 16:9) */
export const FOOTER_SCENE_BG_SRC = '/food/opt/footer-scene-bg.webp';

/** Links to existing sections only — zero invented destinations. */
export const FOOTER_LINK_COLUMNS: FooterLinkItem[][] = [
  [
    { label: 'Breakfast', target: 'breakfast' },
    { label: 'Lunch', target: 'lunch' },
    { label: 'Dinner', target: 'dinner' },
  ],
  [
    { label: 'Menu Book', target: 'menu-book' },
    { label: 'All Dishes', target: 'dish-range' },
  ],
  [
    { label: 'Rate a meal', target: 'rate' },
    { label: 'Floor Verdict', target: 'verdict' },
  ],
];

/** Exact derived mess timings from src/data/menu.ts */
export function getMessTimingsSummary(): Array<{ id: MealId; label: string; window: string }> {
  return MEAL_ORDER.map((id) => ({
    id,
    label: MEALS[id].label,
    window: MEALS[id].servingWindow,
  }));
}

/** Alpha-verified tight opaque bounds inside each 1152x864 (4:3) transparent PNG */
const PLATE_CROP: FooterCropBounds = {
  opaqueLeftPct: 12.2,
  opaqueRightPct: 91.0,
  opaqueTopPct: 25.3,
  opaqueBottomPct: 88.8,
};

const THALI_CROP: FooterCropBounds = {
  opaqueLeftPct: 12.2,
  opaqueRightPct: 90.6,
  opaqueTopPct: 23.3,
  opaqueBottomPct: 88.1,
};

const DOSA_CROP: FooterCropBounds = {
  opaqueLeftPct: 12.3,
  opaqueRightPct: 90.8,
  opaqueTopPct: 23.4,
  opaqueBottomPct: 88.8,
};

const DAL_CROP: FooterCropBounds = {
  opaqueLeftPct: 28.5,
  opaqueRightPct: 71.2,
  opaqueTopPct: 31.5,
  opaqueBottomPct: 71.9,
};

const SABZI_CROP: FooterCropBounds = {
  opaqueLeftPct: 28.1,
  opaqueRightPct: 71.6,
  opaqueTopPct: 32.2,
  opaqueBottomPct: 71.5,
};

const CHAAS_CROP: FooterCropBounds = {
  opaqueLeftPct: 35.8,
  opaqueRightPct: 64.0,
  opaqueTopPct: 19.0,
  opaqueBottomPct: 67.8,
};

/**
 * 12 hand-placed static food pieces locked inside the single 16:9 stage:
 * - Scaled ~1.6x larger across three fuller overlapping clusters (Left 4, Centre 4, Right 4).
 * - Red THALI letters span 22.1%-69.4% height; bottom quarter starts at 57.6% from top.
 * - Every piece stays >= 57.6% from top so food covers no more than the bottom quarter of THALI.
 * - One large front bowl sits centred at (91%, 84%), 14% wide, fully covering the background sparkle mark.
 * - Stronger dark contact shadows and softer wider shadows falling to the right match the upper-left sun.
 */
export const FOOTER_STAGE_ITEMS: FooterStageItem[] = [
  // ---------- LEFT CLUSTER (4 pieces, ~2%-31%) ----------
  {
    id: 'left-poha-back',
    cluster: 'left',
    row: 'back',
    kind: 'plate',
    label: 'Poha with sev plate',
    photoSrc: '/food/opt/poha-plate.webp',
    photoAlt: 'Yellow poha topped with peanuts, sev, and coriander on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    crop: PLATE_CROP,
    centerXPct: 10.6,
    baseTopPct: 75.8,
    visibleWidthPct: 16.4,
    zIndex: 10,
    filter: 'brightness(0.99) contrast(1.05) saturate(1.05) sepia(0.11)',
    contactShadow: { widthPctOfItem: 84, heightPctOfStage: 2.2, offsetXPct: 5, offsetYPx: 2, opacity: 0.78 },
    rightShadow: { widthPctOfItem: 152, heightPctOfStage: 4.5, offsetXPct: 28, offsetYPx: 5, opacity: 0.48 },
  },
  {
    id: 'left-paratha-back',
    cluster: 'left',
    row: 'back',
    kind: 'plate',
    label: 'Stuffed paratha plate',
    photoSrc: '/food/opt/stuffed-paratha-plate.webp',
    photoAlt: 'Two golden stuffed parathas with curd and pickle on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    crop: PLATE_CROP,
    centerXPct: 21.6,
    baseTopPct: 77.4,
    visibleWidthPct: 18.2,
    showOnMobile: true,
    zIndex: 12,
    filter: 'brightness(0.99) contrast(1.06) saturate(1.07) sepia(0.12)',
    contactShadow: { widthPctOfItem: 84, heightPctOfStage: 2.4, offsetXPct: 6, offsetYPx: 2, opacity: 0.78 },
    rightShadow: { widthPctOfItem: 154, heightPctOfStage: 4.8, offsetXPct: 30, offsetYPx: 5, opacity: 0.5 },
  },
  {
    id: 'left-dal-front',
    cluster: 'left',
    row: 'front',
    kind: 'bowl',
    label: 'Dal tadka katori',
    photoSrc: '/food/opt/dal-tadka-bowl.webp',
    photoAlt: 'Yellow dal tadka garnished with coriander in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    crop: DAL_CROP,
    centerXPct: 13.8,
    baseTopPct: 83.2,
    visibleWidthPct: 11.8,
    showOnMobile: true,
    zIndex: 22,
    filter: 'brightness(1.0) contrast(1.07) saturate(1.08) sepia(0.1)',
    contactShadow: { widthPctOfItem: 82, heightPctOfStage: 2.3, offsetXPct: 5, offsetYPx: 2, opacity: 0.82 },
    rightShadow: { widthPctOfItem: 156, heightPctOfStage: 4.4, offsetXPct: 32, offsetYPx: 5, opacity: 0.5 },
  },
  {
    id: 'left-sabzi-front',
    cluster: 'left',
    row: 'front',
    kind: 'bowl',
    label: 'Mixed veg sabzi katori',
    photoSrc: '/food/opt/mixed-veg-sabzi-bowl.webp',
    photoAlt: 'Mixed vegetable sabzi with carrots, peas, and cauliflower in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    crop: SABZI_CROP,
    centerXPct: 25.0,
    baseTopPct: 83.8,
    visibleWidthPct: 10.4,
    zIndex: 24,
    filter: 'brightness(1.0) contrast(1.07) saturate(1.08) sepia(0.1)',
    contactShadow: { widthPctOfItem: 82, heightPctOfStage: 2.2, offsetXPct: 5, offsetYPx: 2, opacity: 0.8 },
    rightShadow: { widthPctOfItem: 154, heightPctOfStage: 4.2, offsetXPct: 30, offsetYPx: 5, opacity: 0.48 },
  },

  // ---------- CENTRE CLUSTER (4 pieces, ~33%-68%) ----------
  {
    id: 'center-chaas-back',
    cluster: 'center',
    row: 'back',
    kind: 'glass',
    label: 'Masala chaas steel tumbler',
    photoSrc: '/food/opt/masala-chaas-glass.webp',
    photoAlt: 'Chilled spiced buttermilk with herbs and cumin in a steel tumbler',
    clipPath: 'inset(14% 30% 28% 30%)',
    crop: CHAAS_CROP,
    centerXPct: 40.0,
    baseTopPct: 79.4,
    visibleWidthPct: 9.2,
    showOnMobile: true,
    zIndex: 11,
    filter: 'brightness(0.99) contrast(1.06) saturate(1.05) sepia(0.12)',
    contactShadow: { widthPctOfItem: 90, heightPctOfStage: 2.2, offsetXPct: 8, offsetYPx: 2, opacity: 0.8 },
    rightShadow: { widthPctOfItem: 210, heightPctOfStage: 4.6, offsetXPct: 38, offsetYPx: 5, opacity: 0.5 },
  },
  {
    id: 'center-chole-back',
    cluster: 'center',
    row: 'back',
    kind: 'plate',
    label: 'Chole bhature plate',
    photoSrc: '/food/opt/chole-bhature-plate.webp',
    photoAlt: 'Puffed bhature with spiced chole, onions, and lemon on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    crop: PLATE_CROP,
    centerXPct: 59.0,
    baseTopPct: 76.8,
    visibleWidthPct: 17.6,
    zIndex: 12,
    filter: 'brightness(0.99) contrast(1.06) saturate(1.07) sepia(0.11)',
    contactShadow: { widthPctOfItem: 84, heightPctOfStage: 2.3, offsetXPct: 6, offsetYPx: 2, opacity: 0.78 },
    rightShadow: { widthPctOfItem: 152, heightPctOfStage: 4.6, offsetXPct: 30, offsetYPx: 5, opacity: 0.48 },
  },
  {
    id: 'center-thali-front',
    cluster: 'center',
    row: 'front',
    kind: 'plate',
    label: 'Indian veg thali',
    photoSrc: '/food/opt/indian-veg-thali.webp',
    photoAlt: 'Divided steel thali with rice, paneer curry, dal, sabzi, rotis, salad, and gulab jamun',
    clipPath: PLATE_CORNER_CLIP,
    crop: THALI_CROP,
    centerXPct: 51.4,
    baseTopPct: 83.0,
    visibleWidthPct: 22.6,
    showOnMobile: true,
    zIndex: 23,
    filter: 'brightness(1.0) contrast(1.07) saturate(1.08) sepia(0.1)',
    contactShadow: { widthPctOfItem: 86, heightPctOfStage: 2.6, offsetXPct: 6, offsetYPx: 2, opacity: 0.82 },
    rightShadow: { widthPctOfItem: 154, heightPctOfStage: 5.2, offsetXPct: 28, offsetYPx: 6, opacity: 0.52 },
  },
  {
    id: 'center-idli-front',
    cluster: 'center',
    row: 'front',
    kind: 'plate',
    label: 'Idli sambar chutney plate',
    photoSrc: '/food/opt/idli-sambar-chutney.webp',
    photoAlt: 'Steamed idlis with sambar and coconut chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    crop: PLATE_CROP,
    centerXPct: 39.8,
    baseTopPct: 83.8,
    visibleWidthPct: 12.8,
    zIndex: 25,
    filter: 'brightness(0.98) contrast(1.05) saturate(1.05) sepia(0.13)',
    contactShadow: { widthPctOfItem: 84, heightPctOfStage: 2.2, offsetXPct: 5, offsetYPx: 2, opacity: 0.8 },
    rightShadow: { widthPctOfItem: 152, heightPctOfStage: 4.3, offsetXPct: 28, offsetYPx: 5, opacity: 0.48 },
  },

  // ---------- RIGHT CLUSTER (4 pieces, ~70%-98%; large front bowl covers sparkle at 91%, 84%) ----------
  {
    id: 'right-dosa-back',
    cluster: 'right',
    row: 'back',
    kind: 'plate',
    label: 'Masala dosa plate',
    photoSrc: '/food/opt/masala-dosa-plate.webp',
    photoAlt: 'Golden rolled masala dosa with sambar and coconut chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    crop: DOSA_CROP,
    centerXPct: 80.6,
    baseTopPct: 78.6,
    visibleWidthPct: 18.6,
    showOnMobile: true,
    zIndex: 12,
    filter: 'brightness(0.99) contrast(1.06) saturate(1.07) sepia(0.11)',
    contactShadow: { widthPctOfItem: 84, heightPctOfStage: 2.4, offsetXPct: 6, offsetYPx: 2, opacity: 0.78 },
    rightShadow: { widthPctOfItem: 154, heightPctOfStage: 4.8, offsetXPct: 30, offsetYPx: 5, opacity: 0.5 },
  },
  {
    id: 'right-upma-back',
    cluster: 'right',
    row: 'back',
    kind: 'plate',
    label: 'Upma and chutney plate',
    photoSrc: '/food/opt/upma-chutney-plate.webp',
    photoAlt: 'Semolina upma with cashews and red chutney on a steel plate',
    clipPath: PLATE_CORNER_CLIP,
    crop: PLATE_CROP,
    centerXPct: 89.4,
    baseTopPct: 77.4,
    visibleWidthPct: 16.8,
    zIndex: 15,
    filter: 'brightness(0.98) contrast(1.05) saturate(1.06) sepia(0.12)',
    contactShadow: { widthPctOfItem: 84, heightPctOfStage: 2.2, offsetXPct: 6, offsetYPx: 2, opacity: 0.8 },
    rightShadow: { widthPctOfItem: 152, heightPctOfStage: 4.4, offsetXPct: 28, offsetYPx: 5, opacity: 0.48 },
  },
  {
    id: 'right-sabzi-mirror-front',
    cluster: 'right',
    row: 'front',
    kind: 'bowl',
    label: 'Mixed veg sabzi katori (mirrored)',
    photoSrc: '/food/opt/mixed-veg-sabzi-bowl.webp',
    photoAlt: 'Mixed vegetable sabzi in a steel katori',
    clipPath: 'inset(26% 24% 26% 24%)',
    crop: SABZI_CROP,
    centerXPct: 76.6,
    baseTopPct: 83.6,
    visibleWidthPct: 12.6,
    mirror: true,
    zIndex: 24,
    filter: 'brightness(1.0) contrast(1.07) saturate(1.08) sepia(0.1)',
    contactShadow: { widthPctOfItem: 82, heightPctOfStage: 2.3, offsetXPct: 6, offsetYPx: 2, opacity: 0.82 },
    rightShadow: { widthPctOfItem: 156, heightPctOfStage: 4.5, offsetXPct: 32, offsetYPx: 5, opacity: 0.5 },
  },
  {
    id: 'right-dal-sparkle-front',
    cluster: 'right',
    row: 'front',
    kind: 'bowl',
    label: 'Large dal tadka katori (covering sparkle)',
    photoSrc: '/food/opt/dal-tadka-bowl.webp',
    photoAlt: 'Large steel katori of yellow dal tadka garnished with fresh coriander',
    clipPath: 'inset(26% 24% 26% 24%)',
    crop: DAL_CROP,
    centerXPct: 91.0,
    // Bowl height at 14% width on 16:9 stage is 17.66%, so baseTopPct 92.83% centres it at y = 84.0%.
    baseTopPct: 92.83,
    visibleWidthPct: 14.0,
    mirror: true,
    showOnMobile: true,
    zIndex: 28,
    filter: 'brightness(1.0) contrast(1.08) saturate(1.09) sepia(0.1)',
    contactShadow: { widthPctOfItem: 84, heightPctOfStage: 2.6, offsetXPct: 6, offsetYPx: 2, opacity: 0.84 },
    rightShadow: { widthPctOfItem: 158, heightPctOfStage: 4.8, offsetXPct: 32, offsetYPx: 5, opacity: 0.52 },
  },
];

/** Exact visible content height as % of the 16:9 stage height for a 4:3 PNG cut-out */
export function computeStageItemHeightPct(item: FooterStageItem): number {
  const opaqueW = item.crop.opaqueRightPct - item.crop.opaqueLeftPct;
  const opaqueH = item.crop.opaqueBottomPct - item.crop.opaqueTopPct;
  // 16:9 stage width/height = 1.7778, PNG height/width = 0.75 -> factor = 1.3333
  return item.visibleWidthPct * (16 / 9) * 0.75 * (opaqueH / opaqueW);
}

/**
 * Computes CSS transform/width so the tight opaque food base inside a 1152x864 PNG
 * sits flush at (centerXPct, baseTopPct) with exact visibleWidthPct inside the 16:9 stage.
 */
export function computeCroppedImageBox(item: FooterStageItem): {
  imgWidthPct: number;
  translateXPct: number;
  translateYPct: number;
} {
  const { opaqueLeftPct, opaqueRightPct, opaqueBottomPct } = item.crop;
  const opaqueWidthFrac = (opaqueRightPct - opaqueLeftPct) / 100;
  const opaqueCenterXPct = (opaqueLeftPct + opaqueRightPct) / 2;
  const bottomPadPct = 100 - opaqueBottomPct;

  return {
    imgWidthPct: 100 / opaqueWidthFrac,
    translateXPct: 50 - opaqueCenterXPct,
    translateYPct: bottomPadPct,
  };
}

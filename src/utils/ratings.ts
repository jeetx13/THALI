import {
  FLOORS,
  MEAL_ORDER,
  MEALS,
  MIN_RATINGS,
  WEEKLY_MENU,
  type DayId,
  type FloorInfo,
  type MealId,
  type RatingRecord,
  type RatingRecordMap,
} from '../data/menu';

export const RATINGS_STORAGE_KEY = 'thali_meal_votes_v2';

export interface IstDateParts {
  dateIso: string; // YYYY-MM-DD
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  weekday: DayId; // mon..sun
}

export interface WeekMealSlot {
  dateIso: string;
  dayId: DayId;
  dayLabel: string;
  shortDate: string; // e.g. "26 Dec"
  mealId: MealId;
  mealLabel: string;
  started: boolean;
  startTextIst: string;
  dishes: string[];
}

export interface ThresholdSummary {
  count: number;
  minRequired: number;
  hasEnough: boolean;
  /** Strictly null when count < MIN_RATINGS */
  average: number | null;
  statusText: string;
}

export interface MealHighlight {
  mealId: MealId;
  label: string;
  average: number;
  count: number;
}

export interface FloorVerdict {
  floor: FloorInfo;
  total: ThresholdSummary;
  perMeal: Record<MealId, ThresholdSummary>;
  qualifyingMealCount: number;
  /** Only populated when >= 2 different meals each reach MIN_RATINGS and are NOT tied */
  bestMeal: MealHighlight | null;
  worstMeal: MealHighlight | null;
  isTiedAcrossQualifying: boolean;
  latestNote: string;
}

export interface RatingDraft {
  dateIso: string;
  mealId: MealId;
  floorId: string;
  score: number;
  note: string;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export interface LoadResult {
  records: RatingRecordMap;
  storageAvailable: boolean;
  error?: string;
}

export interface SaveResult {
  ok: boolean;
  error?: string;
}

const WEEKDAY_MAP: Record<string, DayId> = {
  Mon: 'mon',
  Tue: 'tue',
  Wed: 'wed',
  Thu: 'thu',
  Fri: 'fri',
  Sat: 'sat',
  Sun: 'sun',
};

const WEEKDAY_INDEX: Record<DayId, number> = {
  mon: 0,
  tue: 1,
  wed: 2,
  thu: 3,
  fri: 4,
  sat: 5,
  sun: 6,
};

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function makeVoteKey(dateIso: string, mealId: MealId): string {
  return `${dateIso}::${mealId}`;
}

export function getNextMealId(current: MealId): MealId {
  const idx = MEAL_ORDER.indexOf(current);
  return MEAL_ORDER[(idx + 1) % MEAL_ORDER.length];
}

export function getPrevMealId(current: MealId): MealId {
  const idx = MEAL_ORDER.indexOf(current);
  return MEAL_ORDER[(idx - 1 + MEAL_ORDER.length) % MEAL_ORDER.length];
}

/**
 * Extracts calendar date and clock time in Asia/Kolkata regardless of browser timezone.
 */
export function getIstParts(now: Date): IstDateParts {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });

  const parts = fmt.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const year = Number(get('year'));
  const month = Number(get('month'));
  const day = Number(get('day'));
  let hour = Number(get('hour'));
  if (hour === 24) hour = 0;
  const minute = Number(get('minute'));
  const weekday = WEEKDAY_MAP[get('weekday')] ?? 'mon';

  const pad = (n: number) => String(n).padStart(2, '0');
  const dateIso = `${year}-${pad(month)}-${pad(day)}`;

  return { dateIso, year, month, day, hour, minute, weekday };
}

function addDaysUtcIso(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function formatShortIstDate(dateIso: string): string {
  const [, m, d] = dateIso.split('-').map(Number);
  const monthName = MONTH_SHORT[(m - 1) % 12] ?? '';
  return `${d} ${monthName}`;
}

/**
 * Checks whether a meal on a given Asia/Kolkata calendar date has already started.
 * Strictly blocks future dates and future meals later today.
 */
export function hasMealStartedIst(dateIso: string, mealId: MealId, now: Date): boolean {
  const ist = getIstParts(now);
  if (dateIso < ist.dateIso) return true;
  if (dateIso > ist.dateIso) return false;
  const meal = MEALS[mealId];
  const nowMinutes = ist.hour * 60 + ist.minute;
  const startMinutes = meal.startHourIst * 60 + meal.startMinuteIst;
  return nowMinutes >= startMinutes;
}

/**
 * Builds this week's (Mon–Sun in Asia/Kolkata) calendar dates and meal slots with started/future flags.
 */
export function getWeekMealSlots(now: Date): WeekMealSlot[] {
  const ist = getIstParts(now);
  const mondayOffset = -WEEKDAY_INDEX[ist.weekday];
  const slots: WeekMealSlot[] = [];

  for (let i = 0; i < 7; i++) {
    const dayMenu = WEEKLY_MENU[i];
    const dateIso = addDaysUtcIso(ist.dateIso, mondayOffset + i);
    const shortDate = formatShortIstDate(dateIso);

    for (const mealId of MEAL_ORDER) {
      const meal = MEALS[mealId];
      const started = hasMealStartedIst(dateIso, mealId, now);
      const startTextIst = `${String(meal.startHourIst).padStart(2, '0')}:${String(
        meal.startMinuteIst,
      ).padStart(2, '0')} IST`;

      slots.push({
        dateIso,
        dayId: dayMenu.id,
        dayLabel: dayMenu.shortDay,
        shortDate,
        mealId,
        mealLabel: meal.label,
        started,
        startTextIst,
        dishes: dayMenu[mealId],
      });
    }
  }

  return slots;
}

export function getLatestStartedSlot(now: Date): WeekMealSlot | null {
  const started = getWeekMealSlots(now).filter((slot) => slot.started);
  if (started.length === 0) return null;
  return started[started.length - 1];
}

export function formatNotEnoughText(count: number): string {
  return `Not enough ratings yet (${count} of ${MIN_RATINGS})`;
}

export function summarizeThreshold(scores: number[]): ThresholdSummary {
  const count = scores.length;
  if (count < MIN_RATINGS) {
    return {
      count,
      minRequired: MIN_RATINGS,
      hasEnough: false,
      average: null,
      statusText: formatNotEnoughText(count),
    };
  }
  const sum = scores.reduce((acc, s) => acc + s, 0);
  const average = Number((sum / count).toFixed(1));
  return {
    count,
    minRequired: MIN_RATINGS,
    hasEnough: true,
    average,
    statusText: `${average.toFixed(1)} out of 5 from ${count} ratings`,
  };
}

export function computeMealSummary(records: RatingRecord[], mealId: MealId): ThresholdSummary {
  const scores = records.filter((r) => r.mealId === mealId).map((r) => r.score);
  return summarizeThreshold(scores);
}

/**
 * Computes full verdict for one floor, strictly enforcing:
 * - MIN_RATINGS threshold before showing any average/score
 * - Best/worst meal shown ONLY when >= 2 different meals each meet MIN_RATINGS
 * - Ties NEVER ranked as best or worst
 */
export function computeFloorVerdict(
  records: RatingRecord[],
  floor: FloorInfo,
): FloorVerdict {
  const floorEntries = records
    .filter((r) => r.floorId === floor.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const total = summarizeThreshold(floorEntries.map((r) => r.score));
  const perMeal: Record<MealId, ThresholdSummary> = {
    breakfast: summarizeThreshold(
      floorEntries.filter((r) => r.mealId === 'breakfast').map((r) => r.score),
    ),
    lunch: summarizeThreshold(
      floorEntries.filter((r) => r.mealId === 'lunch').map((r) => r.score),
    ),
    dinner: summarizeThreshold(
      floorEntries.filter((r) => r.mealId === 'dinner').map((r) => r.score),
    ),
  };

  const qualifying: MealHighlight[] = MEAL_ORDER.filter((m) => perMeal[m].hasEnough).map(
    (m) => ({
      mealId: m,
      label: MEALS[m].label,
      average: perMeal[m].average as number,
      count: perMeal[m].count,
    }),
  );

  let bestMeal: MealHighlight | null = null;
  let worstMeal: MealHighlight | null = null;
  let isTiedAcrossQualifying = false;

  if (qualifying.length >= 2) {
    const maxAvg = Math.max(...qualifying.map((q) => q.average));
    const minAvg = Math.min(...qualifying.map((q) => q.average));

    if (maxAvg === minAvg) {
      isTiedAcrossQualifying = true;
    } else {
      const topMatches = qualifying.filter((q) => q.average === maxAvg);
      const bottomMatches = qualifying.filter((q) => q.average === minAvg);
      // Never rank ties as best or worst
      bestMeal = topMatches.length === 1 ? topMatches[0] : null;
      worstMeal = bottomMatches.length === 1 ? bottomMatches[0] : null;
    }
  }

  return {
    floor,
    total,
    perMeal,
    qualifyingMealCount: qualifying.length,
    bestMeal,
    worstMeal,
    isTiedAcrossQualifying,
    latestNote: floorEntries.find((e) => e.note.trim().length > 0)?.note ?? '',
  };
}

export function computeAllFloorVerdicts(
  records: RatingRecord[],
  floors: FloorInfo[] = FLOORS,
): FloorVerdict[] {
  return floors.map((floor) => computeFloorVerdict(records, floor));
}

export function validateRatingDraft(draft: RatingDraft, now: Date): ValidationResult {
  if (!MEAL_ORDER.includes(draft.mealId)) {
    return { ok: false, error: 'Choose breakfast, lunch, or dinner.' };
  }
  if (!FLOORS.some((f) => f.id === draft.floorId)) {
    return { ok: false, error: 'Select your hostel floor.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.dateIso)) {
    return { ok: false, error: 'Pick a valid meal date from this week.' };
  }
  const weekDates = new Set(getWeekMealSlots(now).map((s) => s.dateIso));
  if (!weekDates.has(draft.dateIso)) {
    return { ok: false, error: 'Pick a meal from this week.' };
  }
  if (!hasMealStartedIst(draft.dateIso, draft.mealId, now)) {
    return {
      ok: false,
      error: 'That meal has not started yet in Asia/Kolkata time.',
    };
  }
  if (!Number.isInteger(draft.score) || draft.score < 1 || draft.score > 5) {
    return { ok: false, error: 'Pick a score from 1 to 5.' };
  }
  if (draft.note.trim().length > 140) {
    return { ok: false, error: 'Keep your note under 140 characters.' };
  }
  return { ok: true };
}

/**
 * Inserts or replaces a browser vote strictly keyed by dateIso + mealId.
 * Switching floors for the same date + meal REPLACES the existing record.
 */
export function upsertVoteRecord(
  current: RatingRecordMap,
  draft: RatingDraft,
  nowIso: string,
): { next: RatingRecordMap; record: RatingRecord; replaced: boolean; previousFloorId?: string } {
  const key = makeVoteKey(draft.dateIso, draft.mealId);
  const existing = current[key];
  const record: RatingRecord = {
    id: key,
    dateIso: draft.dateIso,
    mealId: draft.mealId,
    floorId: draft.floorId,
    score: draft.score,
    note: draft.note.trim(),
    updatedAt: nowIso,
  };
  return {
    next: { ...current, [key]: record },
    record,
    replaced: Boolean(existing),
    previousFloorId: existing?.floorId,
  };
}

export function loadVotesFromStorage(storage: StorageLike | null): LoadResult {
  if (!storage) {
    return {
      records: {},
      storageAvailable: false,
      error: 'Ratings cannot be saved because browser storage is unavailable.',
    };
  }
  try {
    const raw = storage.getItem(RATINGS_STORAGE_KEY);
    if (!raw) {
      return { records: {}, storageAvailable: true };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { records: {}, storageAvailable: true };
    }
    return { records: parsed as RatingRecordMap, storageAvailable: true };
  } catch {
    return {
      records: {},
      storageAvailable: false,
      error: 'Ratings cannot be saved because browser storage could not be read.',
    };
  }
}

export function saveVotesToStorage(
  storage: StorageLike | null,
  records: RatingRecordMap,
): SaveResult {
  if (!storage) {
    return {
      ok: false,
      error: 'Ratings cannot be saved because browser storage is unavailable.',
    };
  }
  try {
    storage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(records));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Ratings cannot be saved in this browser. Storage is blocked or full.',
    };
  }
}

export function getRatingAngleDeg(score: number): number {
  // Analog kitchen scale arc from -112 deg (score 0/rest) to +112 deg (score 5)
  const clamped = Math.max(0, Math.min(5, score));
  return -112 + (clamped / 5) * 224;
}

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

export type RatingsSyncState = 'loading' | 'ready' | 'offline' | 'error';

export const RATINGS_WINDOW_DAYS = 28;
export const RATINGS_WINDOW_LABEL = 'Last 4 weeks';

export interface IstDateParts {
  dateIso: string; // YYYY-MM-DD
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  weekday: DayId; // mon..sun
}

export interface IstWeekBounds {
  startDateIso: string; // Monday YYYY-MM-DD in Asia/Kolkata
  endDateIso: string; // Sunday YYYY-MM-DD in Asia/Kolkata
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
}

export interface RatingDraft {
  dateIso: string;
  mealId: MealId;
  floorId: string;
  score: number;
}

export interface FirestoreRatingPayload {
  floorId: string;
  mealId: MealId;
  dateIso: string;
  score: number;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export interface ClassifiedFirebaseError {
  kind: 'offline' | 'error';
  message: string;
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

const VALID_FLOOR_IDS = new Set(FLOORS.map((f) => f.id));
const VALID_MEAL_IDS = new Set<string>(MEAL_ORDER);
const DATE_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function makeVoteKey(dateIso: string, mealId: MealId): string {
  return `${dateIso}::${mealId}`;
}

/**
 * Exact Firestore document ID required by schema & security rules:
 * `ratings/{uid}_{dateIso}_{mealId}`
 */
export function makeRatingDocId(uid: string, dateIso: string, mealId: MealId): string {
  return `${uid}_${dateIso}_${mealId}`;
}

export function isOwnedRatingDocId(
  docId: string,
  uid: string,
  dateIso: string,
  mealId: MealId,
): boolean {
  return Boolean(uid) && docId === makeRatingDocId(uid, dateIso, mealId);
}

/**
 * Builds the exact 4 client fields for Firestore (caller attaches `updatedAt: serverTimestamp()`).
 */
export function buildRatingPayload(draft: RatingDraft): FirestoreRatingPayload {
  return {
    floorId: draft.floorId,
    mealId: draft.mealId,
    dateIso: draft.dateIso,
    score: draft.score,
  };
}

/**
 * Strictly parses a Firestore ratings document; returns null if any required field is invalid.
 */
export function parseFirestoreRatingDoc(
  docId: string,
  data: Record<string, unknown> | undefined | null,
  updatedAtIso: string | null,
): RatingRecord | null {
  if (!docId || !data || typeof data !== 'object') return null;

  const { floorId, mealId, dateIso, score } = data;

  if (typeof floorId !== 'string' || !VALID_FLOOR_IDS.has(floorId)) return null;
  if (typeof mealId !== 'string' || !VALID_MEAL_IDS.has(mealId)) return null;
  if (typeof dateIso !== 'string' || !DATE_ISO_REGEX.test(dateIso)) return null;
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 1 || score > 5) {
    return null;
  }

  return {
    id: docId,
    floorId,
    mealId: mealId as MealId,
    dateIso,
    score,
    updatedAt: updatedAtIso ?? '',
  };
}

export function classifyFirebaseError(error: unknown): ClassifiedFirebaseError {
  const code =
    error && typeof error === 'object' && 'code' in error && typeof (error as { code?: unknown }).code === 'string'
      ? (error as { code: string }).code
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const lower = `${code} ${rawMessage}`.toLowerCase();

  if (
    lower.includes('unavailable') ||
    lower.includes('network-request-failed') ||
    lower.includes('client is offline') ||
    lower.includes('failed to fetch') ||
    lower.includes('offline')
  ) {
    return {
      kind: 'offline',
      message: 'You appear to be offline. Live ratings will sync once you reconnect.',
    };
  }

  if (lower.includes('operation-not-allowed') || lower.includes('admin-restricted-operation')) {
    return {
      kind: 'error',
      message: 'Anonymous sign-in is not enabled yet in Firebase Console.',
    };
  }

  if (lower.includes('quota') || lower.includes('resource-exhausted')) {
    return {
      kind: 'error',
      message: 'Daily ratings quota reached. Please try again tomorrow.',
    };
  }

  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return {
      kind: 'error',
      message: 'Ratings could not be loaded or saved because access was denied.',
    };
  }

  return {
    kind: 'error',
    message: 'Could not reach shared ratings right now. Please try again.',
  };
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

/**
 * Computes Monday..Sunday inclusive date bounds for the current week in Asia/Kolkata.
 */
export function getIstWeekBounds(now: Date): IstWeekBounds {
  const ist = getIstParts(now);
  const mondayOffset = -WEEKDAY_INDEX[ist.weekday];
  const startDateIso = addDaysUtcIso(ist.dateIso, mondayOffset);
  const endDateIso = addDaysUtcIso(startDateIso, 6);
  return { startDateIso, endDateIso };
}

/**
 * Computes inclusive bounds for the last `days` calendar days ending today in Asia/Kolkata.
 */
export function getIstLastDaysBounds(
  now: Date,
  days: number = RATINGS_WINDOW_DAYS,
): IstWeekBounds {
  const ist = getIstParts(now);
  const safeDays = Math.max(1, Math.floor(days));
  const startDateIso = addDaysUtcIso(ist.dateIso, -(safeDays - 1));
  return { startDateIso, endDateIso: ist.dateIso };
}

export function isDateInIstWeek(dateIso: string, now: Date): boolean {
  if (!DATE_ISO_REGEX.test(dateIso)) return false;
  const { startDateIso, endDateIso } = getIstWeekBounds(now);
  return dateIso >= startDateIso && dateIso <= endDateIso;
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
  const { startDateIso } = getIstWeekBounds(now);
  const slots: WeekMealSlot[] = [];

  for (let i = 0; i < 7; i++) {
    const dayMenu = WEEKLY_MENU[i];
    const dateIso = addDaysUtcIso(startDateIso, i);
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

/**
 * Returns the latest meal slot that has already started today in Asia/Kolkata,
 * or null if today's breakfast has not started yet (before 07:30 IST).
 */
export function getLatestStartedSlotToday(now: Date): WeekMealSlot | null {
  const ist = getIstParts(now);
  const startedToday = getWeekMealSlots(now).filter(
    (slot) => slot.dateIso === ist.dateIso && slot.started,
  );
  if (startedToday.length === 0) return null;
  return startedToday[startedToday.length - 1];
}

export const BE_FIRST_TO_RATE_TEXT = 'Be one of the first to rate';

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
  const floorEntries = records.filter((r) => r.floorId === floor.id);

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
  if (!VALID_FLOOR_IDS.has(draft.floorId)) {
    return { ok: false, error: 'Select your hostel floor.' };
  }
  if (!DATE_ISO_REGEX.test(draft.dateIso)) {
    return { ok: false, error: 'Pick a valid meal date from this week.' };
  }
  if (!isDateInIstWeek(draft.dateIso, now)) {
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
  return { ok: true };
}

/**
 * Inserts or replaces a visitor's rating strictly keyed by dateIso + mealId.
 * Switching floors for the same date + meal REPLACES the existing record.
 */
export function upsertVoteRecord(
  current: RatingRecordMap,
  draft: RatingDraft,
  nowIso: string,
  docId?: string,
): { next: RatingRecordMap; record: RatingRecord; replaced: boolean; previousFloorId?: string } {
  const key = makeVoteKey(draft.dateIso, draft.mealId);
  const existing = current[key];
  const record: RatingRecord = {
    id: docId ?? key,
    dateIso: draft.dateIso,
    mealId: draft.mealId,
    floorId: draft.floorId,
    score: draft.score,
    updatedAt: nowIso,
  };
  return {
    next: { ...current, [key]: record },
    record,
    replaced: Boolean(existing),
    previousFloorId: existing?.floorId,
  };
}

export function getRatingAngleDeg(score: number): number {
  // Analog kitchen scale arc from -112 deg (score 0/rest) to +112 deg (score 5)
  const clamped = Math.max(0, Math.min(5, score));
  return -112 + (clamped / 5) * 224;
}

/**
 * Formats a meal's IST start time in 12-hour form (e.g. "7:30 AM", "12:30 PM", "7:30 PM").
 */
export function formatMealStartTime12h(mealId: MealId): string {
  const meal = MEALS[mealId];
  const suffix = meal.startHourIst >= 12 ? 'PM' : 'AM';
  const hour12 = meal.startHourIst % 12 || 12;
  const mins = String(meal.startMinuteIst).padStart(2, '0');
  return `${hour12}:${mins} ${suffix}`;
}

export interface RatingSubmitStateInput {
  isSaving: boolean;
  syncState: RatingsSyncState;
  hasAnyStartedThisWeek: boolean;
  activeSlotStarted: boolean;
  activeSlotMealId: MealId;
  effectiveScore: number | null;
  hasExistingVote: boolean;
}

export interface RatingSubmitState {
  disabled: boolean;
  label: string;
}

/**
 * Derives the Rating Dial submit button disabled state and label cleanly.
 */
export function getRatingSubmitState(input: RatingSubmitStateInput): RatingSubmitState {
  if (input.isSaving) {
    return { disabled: true, label: 'Saving…' };
  }
  if (input.syncState === 'offline') {
    return { disabled: true, label: 'Offline — cannot save' };
  }
  if (input.syncState === 'error') {
    return { disabled: true, label: 'Ratings unavailable' };
  }
  if (!input.hasAnyStartedThisWeek) {
    return { disabled: true, label: 'Ratings open Monday at 7:30 AM' };
  }
  if (!input.activeSlotStarted) {
    return {
      disabled: true,
      label: `Opens at ${formatMealStartTime12h(input.activeSlotMealId)}`,
    };
  }
  if (input.effectiveScore === null && !input.hasExistingVote) {
    return { disabled: true, label: 'Pick a score' };
  }
  const label = input.hasExistingVote ? 'Replace rating' : 'Stamp rating';
  if (input.syncState === 'loading') {
    return { disabled: true, label };
  }
  return { disabled: false, label };
}

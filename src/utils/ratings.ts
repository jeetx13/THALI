import { FLOORS, MEAL_ORDER, type FloorInfo, type MealId, type RatingEntry } from '../data/menu';

export interface FloorAverageSummary {
  floor: FloorInfo;
  average: number;
  count: number;
  latestNote: string;
}

export interface RatingDraft {
  mealId: MealId;
  floorId: string;
  score: number;
  note: string;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function getNextMealId(current: MealId): MealId {
  const idx = MEAL_ORDER.indexOf(current);
  return MEAL_ORDER[(idx + 1) % MEAL_ORDER.length];
}

export function getPrevMealId(current: MealId): MealId {
  const idx = MEAL_ORDER.indexOf(current);
  return MEAL_ORDER[(idx - 1 + MEAL_ORDER.length) % MEAL_ORDER.length];
}

export function computeMealAverage(ratings: RatingEntry[], mealId: MealId): {
  average: number;
  count: number;
} {
  const matching = ratings.filter((entry) => entry.mealId === mealId);
  if (matching.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = matching.reduce((acc, entry) => acc + entry.score, 0);
  return {
    average: Number((sum / matching.length).toFixed(1)),
    count: matching.length,
  };
}

export function computeFloorBreakdown(
  ratings: RatingEntry[],
  mealId: MealId | 'all',
  floors: FloorInfo[] = FLOORS,
): FloorAverageSummary[] {
  return floors.map((floor) => {
    const entries = ratings
      .filter((entry) => entry.floorId === floor.id && (mealId === 'all' || entry.mealId === mealId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    if (entries.length === 0) {
      return { floor, average: 0, count: 0, latestNote: '' };
    }

    const sum = entries.reduce((acc, item) => acc + item.score, 0);
    return {
      floor,
      average: Number((sum / entries.length).toFixed(1)),
      count: entries.length,
      latestNote: entries[0]?.note ?? '',
    };
  });
}

export function validateRatingDraft(draft: RatingDraft): ValidationResult {
  if (!MEAL_ORDER.includes(draft.mealId)) {
    return { ok: false, error: 'Pick a meal to rate.' };
  }
  if (!FLOORS.some((f) => f.id === draft.floorId)) {
    return { ok: false, error: 'Select your hostel floor.' };
  }
  if (!Number.isInteger(draft.score) || draft.score < 1 || draft.score > 5) {
    return { ok: false, error: 'Choose a rating from 1 to 5.' };
  }
  if (draft.note.trim().length > 140) {
    return { ok: false, error: 'Keep your note under 140 characters.' };
  }
  return { ok: true };
}

export function createRatingEntry(draft: RatingDraft, nowIso: string, id: string): RatingEntry {
  return {
    id,
    mealId: draft.mealId,
    floorId: draft.floorId,
    score: draft.score,
    note: draft.note.trim(),
    createdAt: nowIso,
  };
}

export function formatRatingScore(score: number): string {
  return score > 0 ? score.toFixed(1) : '—';
}

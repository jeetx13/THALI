import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOORS, MIN_RATINGS, SAMPLE_RATINGS, type RatingRecord } from '../data/menu';
import {
  computeFloorVerdict,
  computeMealSummary,
  getIstParts,
  getRatingAngleDeg,
  getWeekMealSlots,
  hasMealStartedIst,
  loadVotesFromStorage,
  saveVotesToStorage,
  upsertVoteRecord,
  validateRatingDraft,
  type StorageLike,
} from './ratings';

// Fixed instant: 2026-12-26 08:30 UTC == 2026-12-26 14:00 IST (Saturday afternoon)
const SAT_1400_IST = new Date('2026-12-26T08:30:00Z');

test('MIN_RATINGS constant is strictly 5', () => {
  assert.equal(MIN_RATINGS, 5);
});

test('getIstParts computes Asia/Kolkata date and time accurately', () => {
  const ist = getIstParts(SAT_1400_IST);
  assert.equal(ist.dateIso, '2026-12-26');
  assert.equal(ist.hour, 14);
  assert.equal(ist.minute, 0);
  assert.equal(ist.weekday, 'sat');
});

test('hasMealStartedIst blocks future dates and today unstarted meals', () => {
  // Saturday 14:00 IST: breakfast (07:30) and lunch (12:30) started; dinner (19:30) not yet!
  assert.equal(hasMealStartedIst('2026-12-25', 'dinner', SAT_1400_IST), true);
  assert.equal(hasMealStartedIst('2026-12-26', 'breakfast', SAT_1400_IST), true);
  assert.equal(hasMealStartedIst('2026-12-26', 'lunch', SAT_1400_IST), true);
  assert.equal(hasMealStartedIst('2026-12-26', 'dinner', SAT_1400_IST), false);
  assert.equal(hasMealStartedIst('2026-12-27', 'breakfast', SAT_1400_IST), false);

  // Exact dinner start boundary at 19:29 vs 19:30 IST (13:59 vs 14:00 UTC)
  assert.equal(hasMealStartedIst('2026-12-26', 'dinner', new Date('2026-12-26T13:59:00Z')), false);
  assert.equal(hasMealStartedIst('2026-12-26', 'dinner', new Date('2026-12-26T14:00:00Z')), true);
});

test('validateRatingDraft rejects future meals and accepts started meals from this week', () => {
  const futureDinner = validateRatingDraft(
    { dateIso: '2026-12-26', mealId: 'dinner', floorId: 'floor-1', score: 4, note: '' },
    SAT_1400_IST,
  );
  assert.equal(futureDinner.ok, false);

  const startedLunch = validateRatingDraft(
    { dateIso: '2026-12-26', mealId: 'lunch', floorId: 'floor-1', score: 5, note: 'Hot bhature.' },
    SAT_1400_IST,
  );
  assert.equal(startedLunch.ok, true);

  const slots = getWeekMealSlots(SAT_1400_IST);
  assert.equal(slots.length, 21);
  assert.equal(slots.filter((s) => s.dateIso === '2026-12-27' && s.started).length, 0);
});

test('upsertVoteRecord strictly replaces existing vote for same date + meal even if floor changes', () => {
  const first = upsertVoteRecord(
    {},
    { dateIso: '2026-12-26', mealId: 'lunch', floorId: 'floor-0', score: 3, note: 'First try' },
    '2026-12-26T08:30:00Z',
  );
  assert.equal(Object.keys(first.next).length, 1);
  assert.equal(first.replaced, false);

  const second = upsertVoteRecord(
    first.next,
    { dateIso: '2026-12-26', mealId: 'lunch', floorId: 'floor-3', score: 5, note: 'Changed floor' },
    '2026-12-26T08:35:00Z',
  );
  assert.equal(Object.keys(second.next).length, 1);
  assert.equal(second.replaced, true);
  assert.equal(second.previousFloorId, 'floor-0');
  assert.equal(second.record.floorId, 'floor-3');
  assert.equal(second.record.score, 5);
});

test('threshold hides average below MIN_RATINGS and reveals it at MIN_RATINGS', () => {
  const fourVotes: RatingRecord[] = [1, 2, 3, 4].map((i) => ({
    id: `v${i}`,
    dateIso: `2026-12-2${i}`,
    mealId: 'breakfast',
    floorId: 'floor-0',
    score: 5,
    note: '',
    updatedAt: `2026-12-2${i}T08:00:00Z`,
  }));
  const below = computeMealSummary(fourVotes, 'breakfast');
  assert.equal(below.hasEnough, false);
  assert.equal(below.average, null);
  assert.equal(below.statusText, 'Not enough ratings yet (4 of 5)');

  const fiveVotes: RatingRecord[] = [
    ...fourVotes,
    {
      id: 'v5',
      dateIso: '2026-12-25',
      mealId: 'breakfast',
      floorId: 'floor-0',
      score: 4,
      note: '',
      updatedAt: '2026-12-25T08:00:00Z',
    },
  ];
  const atThreshold = computeMealSummary(fiveVotes, 'breakfast');
  assert.equal(atThreshold.hasEnough, true);
  assert.equal(atThreshold.average, 4.8);
});

test('floor verdict enforces >= 2 qualifying meals and never ranks ties as best or worst', () => {
  // Ground floor in sample data: breakfast 4.6, lunch 4.2, dinner 3.0 -> clear best & worst
  const ground = computeFloorVerdict(SAMPLE_RATINGS, FLOORS[0]);
  assert.equal(ground.bestMeal?.mealId, 'breakfast');
  assert.equal(ground.worstMeal?.mealId, 'dinner');

  // 2nd floor in sample data: all 3 meals tied at 4.0 -> no best or worst!
  const second = computeFloorVerdict(SAMPLE_RATINGS, FLOORS[2]);
  assert.equal(second.isTiedAcrossQualifying, true);
  assert.equal(second.bestMeal, null);
  assert.equal(second.worstMeal, null);

  // 3rd floor in sample data: only 3 total votes -> below threshold, no score!
  const third = computeFloorVerdict(SAMPLE_RATINGS, FLOORS[3]);
  assert.equal(third.total.hasEnough, false);
  assert.equal(third.total.average, null);
  assert.equal(third.total.statusText, 'Not enough ratings yet (3 of 5)');

  // Partial tie at the top: two meals tied at 4.5, one at 3.0 -> bestMeal MUST be null, worstMeal = dinner
  const partialTie: RatingRecord[] = [
    ...Array.from({ length: 5 }, (_, i) => ({
      id: `pt-b-${i}`,
      dateIso: `2026-12-2${i + 1}`,
      mealId: 'breakfast' as const,
      floorId: 'floor-0',
      score: i % 2 === 0 ? 5 : 4,
      note: '',
      updatedAt: '2026-12-25T08:00:00Z',
    })),
    ...Array.from({ length: 5 }, (_, i) => ({
      id: `pt-l-${i}`,
      dateIso: `2026-12-2${i + 1}`,
      mealId: 'lunch' as const,
      floorId: 'floor-0',
      score: i % 2 === 0 ? 5 : 4,
      note: '',
      updatedAt: '2026-12-25T13:00:00Z',
    })),
    ...Array.from({ length: 5 }, (_, i) => ({
      id: `pt-d-${i}`,
      dateIso: `2026-12-2${i + 1}`,
      mealId: 'dinner' as const,
      floorId: 'floor-0',
      score: 3,
      note: '',
      updatedAt: '2026-12-25T20:00:00Z',
    })),
  ];
  const ptVerdict = computeFloorVerdict(partialTie, FLOORS[0]);
  assert.equal(ptVerdict.bestMeal, null);
  assert.equal(ptVerdict.worstMeal?.mealId, 'dinner');
});

test('storage helpers surface clear failure when localStorage throws', () => {
  const broken: StorageLike = {
    getItem: () => {
      throw new Error('denied');
    },
    setItem: () => {
      throw new Error('quota');
    },
  };
  const loaded = loadVotesFromStorage(broken);
  assert.equal(loaded.storageAvailable, false);
  assert.match(loaded.error ?? '', /cannot be saved/i);

  const saved = saveVotesToStorage(broken, {});
  assert.equal(saved.ok, false);
  assert.match(saved.error ?? '', /cannot be saved/i);
});

test('analog dial angle maps 0..5 across symmetric scale arc', () => {
  assert.equal(getRatingAngleDeg(0), -112);
  assert.equal(getRatingAngleDeg(2.5), 0);
  assert.equal(getRatingAngleDeg(5), 112);
});

test('floors list uses Terrace for floor-4 and includes no wing names', () => {
  assert.equal(FLOORS.length, 5);
  assert.deepEqual(
    FLOORS.map((f) => f.label),
    ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor', 'Terrace'],
  );
  assert.equal(FLOORS[4].id, 'floor-4');
  assert.deepEqual(FLOORS[4].posterLines, ['TERRACE', 'FLOOR']);
  for (const floor of FLOORS) {
    assert.equal('wing' in floor, false);
  }
});

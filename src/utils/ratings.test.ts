import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_RATINGS, type RatingEntry } from '../data/menu';
import {
  computeFloorBreakdown,
  computeMealAverage,
  createRatingEntry,
  formatRatingScore,
  getNextMealId,
  getPrevMealId,
  validateRatingDraft,
} from './ratings';

test('meal switching wraps around in both directions', () => {
  assert.equal(getNextMealId('breakfast'), 'lunch');
  assert.equal(getNextMealId('lunch'), 'dinner');
  assert.equal(getNextMealId('dinner'), 'breakfast');
  assert.equal(getPrevMealId('breakfast'), 'dinner');
  assert.equal(getPrevMealId('lunch'), 'breakfast');
  assert.equal(getPrevMealId('dinner'), 'lunch');
});

test('computeMealAverage calculates accurate 1-decimal mean and count', () => {
  const sample: RatingEntry[] = [
    { id: '1', mealId: 'breakfast', floorId: 'floor-0', score: 4, note: '', createdAt: '2026-12-25T08:00:00Z' },
    { id: '2', mealId: 'breakfast', floorId: 'floor-1', score: 5, note: '', createdAt: '2026-12-25T08:05:00Z' },
    { id: '3', mealId: 'lunch', floorId: 'floor-0', score: 2, note: '', createdAt: '2026-12-25T13:00:00Z' },
  ];
  assert.deepEqual(computeMealAverage(sample, 'breakfast'), { average: 4.5, count: 2 });
  assert.deepEqual(computeMealAverage(sample, 'lunch'), { average: 2, count: 1 });
  assert.deepEqual(computeMealAverage(sample, 'dinner'), { average: 0, count: 0 });
});

test('computeFloorBreakdown sorts notes newest first and aggregates per floor', () => {
  const breakdown = computeFloorBreakdown(INITIAL_RATINGS, 'lunch');
  assert.equal(breakdown.length, 5);
  assert.equal(breakdown[0].floor.id, 'floor-0');
  assert.equal(breakdown[0].average, 5);
  assert.equal(breakdown[3].average, 3);
  assert.equal(breakdown[3].latestNote, 'Slightly salty sabzi, great paneer.');
});

test('validateRatingDraft rejects invalid inputs and accepts valid ones', () => {
  assert.equal(validateRatingDraft({ mealId: 'lunch', floorId: '', score: 4, note: '' }).ok, false);
  assert.equal(validateRatingDraft({ mealId: 'lunch', floorId: 'floor-2', score: 0, note: '' }).ok, false);
  assert.equal(
    validateRatingDraft({ mealId: 'lunch', floorId: 'floor-2', score: 5, note: 'a'.repeat(141) }).ok,
    false,
  );
  assert.equal(
    validateRatingDraft({ mealId: 'lunch', floorId: 'floor-2', score: 5, note: 'Crisp bhature.' }).ok,
    true,
  );
});

test('createRatingEntry trims notes and formatRatingScore formats correctly', () => {
  const entry = createRatingEntry(
    { mealId: 'dinner', floorId: 'floor-1', score: 4, note: '  Hot dal!  ' },
    '2026-12-25T20:10:00Z',
    'custom-1',
  );
  assert.equal(entry.note, 'Hot dal!');
  assert.equal(formatRatingScore(4.2), '4.2');
  assert.equal(formatRatingScore(0), '—');
});

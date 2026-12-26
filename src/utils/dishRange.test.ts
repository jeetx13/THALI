import test from 'node:test';
import assert from 'node:assert/strict';
import { WEEKLY_MENU, type MealId } from '../data/menu';
import {
  RANGE_TAB_THEMES,
  getExtraGridColumnCount,
  getUniqueDishesForMeal,
} from './dishRange';

test('getUniqueDishesForMeal lists every menu.ts dish strictly once per meal', () => {
  const meals: MealId[] = ['breakfast', 'lunch', 'dinner'];
  for (const mealId of meals) {
    const expectedKeys = new Set<string>();
    for (const day of WEEKLY_MENU) {
      for (const dish of day[mealId]) {
        expectedKeys.add(dish.trim().toLowerCase());
      }
    }
    const unique = getUniqueDishesForMeal(mealId);
    const actualKeys = unique.map((d) => d.key);
    assert.equal(actualKeys.length, new Set(actualKeys).size, `${mealId} must have no duplicate dishes`);
    assert.deepEqual(new Set(actualKeys), expectedKeys, `${mealId} must cover every dish from WEEKLY_MENU`);
  }
});

test('getUniqueDishesForMeal aggregates exact serving days accurately', () => {
  const lunch = getUniqueDishesForMeal('lunch');
  const dal = lunch.find((d) => d.key === 'dal tadka');
  assert.ok(dal);
  assert.deepEqual(dal.days, ['Mon', 'Wed', 'Thu', 'Fri', 'Sat']);
  assert.equal(dal.daysLabel, 'Mon · Wed · Thu · Fri · Sat');

  const chole = lunch.find((d) => d.key === 'chole bhature');
  assert.ok(chole);
  assert.deepEqual(chole.days, ['Tue', 'Fri', 'Sat']);
});

test('dishes without an existing photo in /public/food/ return null for typographic cards', () => {
  const breakfast = getUniqueDishesForMeal('breakfast');
  const chai = breakfast.find((d) => d.key === 'masala chai');
  assert.ok(chai);
  assert.equal(chai.photo, null);

  const lunch = getUniqueDishesForMeal('lunch');
  const rice = lunch.find((d) => d.key === 'steamed rice');
  assert.ok(rice);
  assert.equal(rice.photo, null);
});

test('no meal tab repeats the same PNG photo src across two cards', () => {
  const meals: MealId[] = ['breakfast', 'lunch', 'dinner'];
  for (const mealId of meals) {
    const srcs = getUniqueDishesForMeal(mealId)
      .map((d) => d.photo?.src)
      .filter((s): s is string => Boolean(s));
    assert.equal(srcs.length, new Set(srcs).size, `${mealId} must not duplicate photo src`);
  }
});

test('getExtraGridColumnCount balances 8, 9, and 12 extra items cleanly', () => {
  assert.equal(getExtraGridColumnCount(8), 4);
  assert.equal(getExtraGridColumnCount(9), 3);
  assert.equal(getExtraGridColumnCount(12), 4);
});

test('all three tabs use distinct wall colors and distinct bento layouts', () => {
  const themes = Object.values(RANGE_TAB_THEMES);
  assert.equal(new Set(themes.map((t) => t.wallColor)).size, 3);
  assert.equal(new Set(themes.map((t) => t.bentoVariant)).size, 3);
});

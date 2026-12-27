import test from 'node:test';
import assert from 'node:assert/strict';
import { WEEKLY_MENU, type MealId } from '../data/menu';
import {
  MOBILE_RANGE_PAGE_SIZE,
  RANGE_TAB_THEMES,
  getExtraGridColumnCount,
  getUniqueDishesForMeal,
  paginateDishesForMobile,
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
  const rice = lunch.find((d) => d.key === 'rice');
  assert.ok(rice);
  assert.deepEqual(rice.days, ['Wed', 'Thu', 'Fri']);
  assert.equal(rice.daysLabel, 'Wed · Thu · Fri');

  const roti = lunch.find((d) => d.key === 'roti');
  assert.ok(roti);
  assert.deepEqual(roti.days, ['Mon', 'Tue', 'Wed', 'Fri', 'Sat']);
});

test('only the 11 specified dishes show photos; all others return null for typographic cards', () => {
  const allowedWithPhoto = new Set([
    'poha',
    'idli',
    'upma',
    'dosa',
    'omelette',
    'aloo paratha',
    'chole bhature',
    'yellow dal',
    'mix veg',
    'chaas',
    'special thali',
  ]);
  const meals: MealId[] = ['breakfast', 'lunch', 'dinner'];
  for (const mealId of meals) {
    for (const dish of getUniqueDishesForMeal(mealId)) {
      if (allowedWithPhoto.has(dish.key)) {
        assert.ok(dish.photo, `${mealId}: ${dish.name} must have a photo`);
      } else {
        assert.equal(dish.photo, null, `${mealId}: ${dish.name} must be text-only`);
      }
    }
  }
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

test('paginateDishesForMobile splits dishes into 6-card pages preserving order', () => {
  assert.equal(MOBILE_RANGE_PAGE_SIZE, 6);
  const meals: MealId[] = ['breakfast', 'lunch', 'dinner'];
  for (const mealId of meals) {
    const all = getUniqueDishesForMeal(mealId);
    const pages = paginateDishesForMobile(all);
    assert.ok(pages.length >= 1);
    assert.deepEqual(pages.flat().map((d) => d.key), all.map((d) => d.key));
    for (let i = 0; i < pages.length - 1; i++) {
      assert.equal(pages[i].length, 6);
    }
    assert.ok(pages[pages.length - 1].length >= 1 && pages[pages.length - 1].length <= 6);
  }
  assert.deepEqual(paginateDishesForMobile([]), []);
  assert.deepEqual(paginateDishesForMobile([1, 2, 3, 4, 5, 6, 7]), [[1, 2, 3, 4, 5, 6], [7]]);
});

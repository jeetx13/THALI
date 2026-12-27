import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WEEKLY_MENU, type MealId } from '../data/menu';
import {
  MOBILE_RANGE_PAGE_SIZE,
  RANGE_TAB_THEMES,
  getDishPhotoRef,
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

test('every dish in WEEKLY_MENU has a photo mapping and every mapped file exists in public/', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const meals: MealId[] = ['breakfast', 'lunch', 'dinner'];
  const missingMappings: string[] = [];
  const missingFiles: string[] = [];

  for (const day of WEEKLY_MENU) {
    for (const mealId of meals) {
      for (const rawDish of day[mealId]) {
        const photo = getDishPhotoRef(rawDish);
        if (!photo) {
          missingMappings.push(`${day.shortDay} ${mealId}: ${rawDish}`);
          continue;
        }
        const filePath = path.join(publicDir, photo.src.replace(/^\//, ''));
        if (!fs.existsSync(filePath)) {
          missingFiles.push(`${rawDish} -> ${photo.src}`);
        }
      }
    }
  }

  assert.deepEqual(missingMappings, [], `Dishes missing photo mapping: ${missingMappings.join(', ')}`);
  assert.deepEqual(missingFiles, [], `Photo mappings pointing to missing files: ${missingFiles.join(', ')}`);

  // Verify Dish Range never hides photos on any card (including shared photos)
  for (const mealId of meals) {
    for (const dish of getUniqueDishesForMeal(mealId)) {
      assert.ok(dish.photo, `${mealId}: ${dish.name} must render a photo`);
      const filePath = path.join(publicDir, dish.photo.src.replace(/^\//, ''));
      assert.ok(fs.existsSync(filePath), `${mealId}: ${dish.name} file missing: ${dish.photo.src}`);
    }
  }
});

test('keeps original 11 mappings and applies explicit shared photo mappings without hiding duplicates', () => {
  const expected: Record<string, string> = {
    // Original 11
    poha: '/food/opt/poha-plate.webp',
    idli: '/food/opt/idli-sambar-chutney.webp',
    upma: '/food/opt/upma-chutney-plate.webp',
    dosa: '/food/opt/masala-dosa-plate.webp',
    omelette: '/food/opt/omelette-bread-plate.webp',
    'aloo paratha': '/food/opt/stuffed-paratha-plate.webp',
    'chole bhature': '/food/opt/chole-bhature-plate.webp',
    'yellow dal': '/food/opt/dal-tadka-bowl.webp',
    'mix veg': '/food/opt/mixed-veg-sabzi-bowl.webp',
    chaas: '/food/opt/masala-chaas-glass.webp',
    'special thali': '/food/opt/indian-veg-thali.webp',
    // Explicit shared mappings
    dal: '/food/opt/dal-tadka-bowl.webp',
    'dal fry': '/food/opt/dal-tadka-bowl.webp',
    'steamed rice': '/food/opt/rice.webp',
    'tea/coffee': '/food/opt/tea.webp',
    paneer: '/food/opt/paneer-butter-masala.webp',
    chole: '/food/opt/chana-masala.webp',
    chutney: '/food/opt/coconut-chutney.webp',
    sweet: '/food/opt/gulab-jamun.webp',
    'aloo fry': '/food/opt/aloo-jeera.webp',
  };

  for (const [key, src] of Object.entries(expected)) {
    const ref = getDishPhotoRef(key);
    assert.ok(ref, `Expected mapping for "${key}"`);
    assert.equal(ref.src, src, `Unexpected photo src for "${key}"`);
  }

  // Confirm shared photos stay visible side-by-side within the same meal tab
  const lunch = getUniqueDishesForMeal('lunch');
  assert.equal(lunch.find((d) => d.key === 'dal')?.photo?.src, '/food/opt/dal-tadka-bowl.webp');
  assert.equal(lunch.find((d) => d.key === 'dal fry')?.photo?.src, '/food/opt/dal-tadka-bowl.webp');
  assert.equal(lunch.find((d) => d.key === 'rice')?.photo?.src, '/food/opt/rice.webp');
  assert.equal(lunch.find((d) => d.key === 'steamed rice')?.photo?.src, '/food/opt/rice.webp');

  const breakfast = getUniqueDishesForMeal('breakfast');
  assert.equal(breakfast.find((d) => d.key === 'tea')?.photo?.src, '/food/opt/tea.webp');
  assert.equal(breakfast.find((d) => d.key === 'tea/coffee')?.photo?.src, '/food/opt/tea.webp');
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

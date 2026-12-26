import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FOOTER_LINK_COLUMNS,
  FOOTER_SCENE_BG_SRC,
  FOOTER_STAGE_ITEMS,
  computeCroppedImageBox,
  computeStageItemHeightPct,
  getMessTimingsSummary,
} from './footerScene';

test('uses exact supplied 16:9 scene background image', () => {
  assert.equal(FOOTER_SCENE_BG_SRC, '/food/Gemini_Generated_Image_5be4882469c46912.png');
});

test('desktop has 10 to 12 scaled pieces in three overlapping clusters', () => {
  assert.ok(FOOTER_STAGE_ITEMS.length >= 10 && FOOTER_STAGE_ITEMS.length <= 12);

  for (const cluster of ['left', 'center', 'right'] as const) {
    const items = FOOTER_STAGE_ITEMS.filter((i) => i.cluster === cluster);
    assert.ok(items.length >= 3, `${cluster} cluster should hold at least 3 pieces`);
  }

  for (const item of FOOTER_STAGE_ITEMS) {
    assert.ok(
      item.visibleWidthPct >= 9 && item.visibleWidthPct <= 24,
      `${item.id} width ${item.visibleWidthPct}% must reflect ~1.6x scale`,
    );
    const leftEdge = item.centerXPct - item.visibleWidthPct / 2;
    const rightEdge = item.centerXPct + item.visibleWidthPct / 2;
    assert.ok(
      leftEdge >= 1 && rightEdge <= 99,
      `${item.id} (${leftEdge.toFixed(1)}%..${rightEdge.toFixed(1)}%) clips outside stage`,
    );
  }
});

test('every piece covers no more than bottom quarter of THALI and stays on the floor', () => {
  for (const item of FOOTER_STAGE_ITEMS) {
    const hPct = computeStageItemHeightPct(item);
    const topPct = item.baseTopPct - hPct;
    assert.ok(
      topPct >= 57.5,
      `${item.id} reaches ${topPct.toFixed(1)}% from top, exceeding bottom quarter (57.6%)`,
    );
    assert.ok(
      item.baseTopPct >= 74 && item.baseTopPct <= 95,
      `${item.id} baseTopPct ${item.baseTopPct}% must stand on the floor`,
    );
  }
});

test('sparkle-covering front bowl sits locked at (91%, 84%), ~14% wide, visible on mobile too', () => {
  const bowl = FOOTER_STAGE_ITEMS.find((i) => i.id === 'right-dal-sparkle-front');
  assert.ok(bowl, 'Missing sparkle-covering bowl');
  assert.equal(bowl.centerXPct, 91.0);
  assert.equal(bowl.visibleWidthPct, 14.0);
  assert.equal(bowl.showOnMobile, true);
  assert.equal(bowl.row, 'front');

  const hPct = computeStageItemHeightPct(bowl);
  const centerYPct = bowl.baseTopPct - hPct / 2;
  assert.ok(Math.abs(centerYPct - 84.0) < 0.15, `Expected centerY ~84%, got ${centerYPct.toFixed(2)}%`);
  // Sparkle mark spans x=89.3..92.8%, y=81.0..86.0%
  assert.ok(bowl.centerXPct - bowl.visibleWidthPct / 2 < 89.3);
  assert.ok(bowl.centerXPct + bowl.visibleWidthPct / 2 > 92.8);
  assert.ok(bowl.baseTopPct - hPct < 81.0);
  assert.ok(bowl.baseTopPct > 86.0);
});

test('back items sit higher than front items, shadows are grounded, and repeats are mirrored + resized', () => {
  for (const cluster of ['left', 'center', 'right'] as const) {
    const back = FOOTER_STAGE_ITEMS.filter((i) => i.cluster === cluster && i.row === 'back');
    const front = FOOTER_STAGE_ITEMS.filter((i) => i.cluster === cluster && i.row === 'front');
    const maxBackBase = Math.max(...back.map((i) => i.baseTopPct));
    const minFrontBase = Math.min(...front.map((i) => i.baseTopPct));
    assert.ok(maxBackBase < minFrontBase, `${cluster} back items must sit higher than front items`);
  }

  for (const item of FOOTER_STAGE_ITEMS) {
    assert.ok(item.contactShadow.opacity >= 0.75, `${item.id} contact shadow should be dark`);
    assert.ok(item.rightShadow.offsetXPct >= 25, `${item.id} right shadow must fall to the right`);
    assert.ok(item.rightShadow.opacity >= 0.45, `${item.id} right shadow should be soft & visible`);
  }

  const bySrc = new Map<string, typeof FOOTER_STAGE_ITEMS>();
  for (const item of FOOTER_STAGE_ITEMS) {
    const list = bySrc.get(item.photoSrc) ?? [];
    list.push(item);
    bySrc.set(item.photoSrc, list);
  }
  for (const [src, list] of bySrc.entries()) {
    assert.ok(list.length <= 2, `${src} repeated more than once`);
    if (list.length === 2) {
      assert.notEqual(Boolean(list[0].mirror), Boolean(list[1].mirror), `${src} repeat must be mirrored`);
      assert.notEqual(list[0].visibleWidthPct, list[1].visibleWidthPct, `${src} repeat must be resized`);
    }
  }
});

test('mobile subset shows fewer items including the sparkle-covering bowl, and crop box aligns opaque base', () => {
  const mobile = FOOTER_STAGE_ITEMS.filter((i) => i.showOnMobile);
  assert.ok(mobile.length >= 4 && mobile.length < FOOTER_STAGE_ITEMS.length);
  assert.ok(mobile.some((i) => i.id === 'right-dal-sparkle-front'));

  const dal = FOOTER_STAGE_ITEMS.find((i) => i.id === 'left-dal-front')!;
  const box = computeCroppedImageBox(dal);
  assert.ok(box.imgWidthPct > 200);
  assert.ok(Math.abs(box.translateYPct - (100 - dal.crop.opaqueBottomPct)) < 0.001);
});

test('links point only to existing sections and mess timings derive from menu.ts', () => {
  const validTargets = new Set([
    'breakfast',
    'lunch',
    'dinner',
    'menu-book',
    'dish-range',
    'rate',
    'verdict',
  ]);
  for (const link of FOOTER_LINK_COLUMNS.flat()) {
    assert.ok(validTargets.has(link.target), `Invalid footer target: ${link.target}`);
  }
  const timings = getMessTimingsSummary();
  assert.deepEqual(
    timings.map((t) => t.id),
    ['breakfast', 'lunch', 'dinner'],
  );
});

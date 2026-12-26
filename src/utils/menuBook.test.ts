import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyDragIntent,
  completeBookTurn,
  computeDragPreviewDeg,
  createInitialBookState,
  getFlippingSheetIndices,
  getTodayDayIndexIst,
  requestBookIndex,
  requestBookStep,
  shouldCommitDragTurn,
} from './menuBook';

test('getTodayDayIndexIst resolves Monday..Sunday in Asia/Kolkata regardless of UTC date', () => {
  // 2026-12-26T20:00:00Z is 2026-12-27 01:30 IST (Sunday = index 6)
  const sundayIst = new Date('2026-12-26T20:00:00Z');
  assert.equal(getTodayDayIndexIst(sundayIst), 6);

  // 2026-12-20T19:00:00Z is 2026-12-21 00:30 IST (Monday = index 0)
  const mondayIst = new Date('2026-12-20T19:00:00Z');
  assert.equal(getTodayDayIndexIst(mondayIst), 0);
});

test('classifyDragIntent strictly protects vertical scrolling', () => {
  // Too small
  assert.equal(classifyDragIntent(4, 3), 'undecided');
  // Pure vertical scroll
  assert.equal(classifyDragIntent(4, 60), 'vertical');
  // Diagonal scroll (vertical dominant or ambiguous)
  assert.equal(classifyDragIntent(30, 26), 'vertical');
  assert.equal(classifyDragIntent(30, 30), 'vertical');
  // Clearly horizontal swipe
  assert.equal(classifyDragIntent(40, 10), 'horizontal');
  assert.equal(classifyDragIntent(-52, 12), 'horizontal');

  assert.equal(shouldCommitDragTurn('vertical', -90), null);
  assert.equal(shouldCommitDragTurn('horizontal', -25), null);
  assert.equal(shouldCommitDragTurn('horizontal', -60), 'forward');
  assert.equal(shouldCommitDragTurn('horizontal', 60), 'backward');
});

test('rapid taps accumulate monotonically without breaking page order or bounds', () => {
  let state = createInitialBookState(0); // Monday
  // Tap Next 3 times rapidly before the first turn finishes
  state = requestBookStep(state, 1);
  assert.equal(state.turning?.fromIndex, 0);
  assert.equal(state.turning?.toIndex, 1);
  assert.equal(state.targetIndex, 1);

  state = requestBookStep(state, 1);
  state = requestBookStep(state, 1);
  // Still only ONE active turn in flight; target queued safely at Thursday (3)
  assert.equal(state.turning?.toIndex, 1);
  assert.equal(state.targetIndex, 3);

  // Completing first turn automatically kicks off the queued turn to Thursday (3)
  state = completeBookTurn(state);
  assert.equal(state.activeIndex, 1);
  assert.equal(state.turning?.fromIndex, 1);
  assert.equal(state.turning?.toIndex, 3);
  assert.equal(state.turning?.direction, 'forward');

  // Finishing queued turn lands cleanly idle on Thursday (3)
  state = completeBookTurn(state);
  assert.equal(state.activeIndex, 3);
  assert.equal(state.turning, null);

  // Boundary clamp: tapping past Sunday (6) never overflows
  state = requestBookIndex(state, 99);
  assert.equal(state.targetIndex, 6);
  state = completeBookTurn(state);
  assert.equal(state.activeIndex, 6);
  assert.equal(state.turning, null);

  // Boundary clamp: tapping before Monday (0) never underflows
  state = requestBookStep(state, 1);
  assert.equal(state.turning, null);
  assert.equal(state.activeIndex, 6);
});

test('reduced motion switches instantly with no 3D turning state', () => {
  const initial = createInitialBookState(2); // Wednesday
  const next = requestBookIndex(initial, 5, true); // Saturday
  assert.equal(next.activeIndex, 5);
  assert.equal(next.targetIndex, 5);
  assert.equal(next.turning, null);
});

test('flipping sheet indices map correctly for forward and backward turns', () => {
  const forwardState = requestBookIndex(createInitialBookState(1), 2);
  const f = getFlippingSheetIndices(forwardState.turning!);
  assert.equal(f.baseLeftIndex, 1);
  assert.equal(f.baseRightIndex, 2);
  assert.equal(f.sheetFrontIndex, 1);
  assert.equal(f.sheetBackIndex, 2);
  assert.equal(f.hingeSide, 'left');
  assert.equal(f.endRotateDeg, -180);

  const backState = requestBookIndex(createInitialBookState(4), 3);
  const b = getFlippingSheetIndices(backState.turning!);
  assert.equal(b.baseLeftIndex, 3);
  assert.equal(b.baseRightIndex, 4);
  assert.equal(b.sheetFrontIndex, 4);
  assert.equal(b.sheetBackIndex, 3);
  assert.equal(b.hingeSide, 'right');
  assert.equal(b.endRotateDeg, 180);
});

test('computeDragPreviewDeg clamps cleanly at first and last day', () => {
  assert.equal(computeDragPreviewDeg('horizontal', 100, 0), 0); // Can't pull before Mon
  assert.equal(computeDragPreviewDeg('horizontal', -100, 6), 0); // Can't pull past Sun
  assert.equal(computeDragPreviewDeg('vertical', -120, 3), 0);
  assert.ok(computeDragPreviewDeg('horizontal', -120, 3) < 0);
});

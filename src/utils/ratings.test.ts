import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLOORS,
  MIN_RATINGS,
  RATING_DISCLAIMER,
  type RatingRecord,
} from '../data/menu';
import {
  BE_FIRST_TO_RATE_TEXT,
  buildRatingPayload,
  classifyFirebaseError,
  computeFloorVerdict,
  computeMealSummary,
  formatMealStartTime12h,
  getIstLastDaysBounds,
  getIstParts,
  getIstWeekBounds,
  getLatestStartedSlotToday,
  getRatingAngleDeg,
  getRatingSubmitState,
  getWeekMealSlots,
  hasMealStartedIst,
  isDateInIstWeek,
  isOwnedRatingDocId,
  makeRatingDocId,
  parseFirestoreRatingDoc,
  RATINGS_WINDOW_DAYS,
  RATINGS_WINDOW_LABEL,
  upsertVoteRecord,
  validateRatingDraft,
} from './ratings';

// Fixed instant: 2026-12-26 08:30 UTC == 2026-12-26 14:00 IST (Saturday afternoon)
const SAT_1400_IST = new Date('2026-12-26T08:30:00Z');

test('MIN_RATINGS constant is strictly 5', () => {
  assert.equal(MIN_RATINGS, 5);
});

test('RATING_DISCLAIMER matches exact required copy', () => {
  assert.equal(RATING_DISCLAIMER, 'Self-reported ratings. Floor not verified.');
});

test('getIstParts computes Asia/Kolkata date and time accurately', () => {
  const ist = getIstParts(SAT_1400_IST);
  assert.equal(ist.dateIso, '2026-12-26');
  assert.equal(ist.hour, 14);
  assert.equal(ist.minute, 0);
  assert.equal(ist.weekday, 'sat');
});

test('getIstWeekBounds returns Monday..Sunday bounds in Asia/Kolkata across UTC rollover', () => {
  // Saturday 2026-12-26 14:00 IST -> Mon 2026-12-21 .. Sun 2026-12-27
  assert.deepEqual(getIstWeekBounds(SAT_1400_IST), {
    startDateIso: '2026-12-21',
    endDateIso: '2026-12-27',
  });

  // Sunday 2026-12-27 19:00 UTC == Monday 2026-12-28 00:30 IST -> next IST week!
  const monEarlyIst = new Date('2026-12-27T19:00:00Z');
  assert.deepEqual(getIstWeekBounds(monEarlyIst), {
    startDateIso: '2026-12-28',
    endDateIso: '2027-01-03',
  });

  assert.equal(isDateInIstWeek('2026-12-21', SAT_1400_IST), true);
  assert.equal(isDateInIstWeek('2026-12-27', SAT_1400_IST), true);
  assert.equal(isDateInIstWeek('2026-12-20', SAT_1400_IST), false);
  assert.equal(isDateInIstWeek('2026-12-28', SAT_1400_IST), false);
});

test('getIstLastDaysBounds returns inclusive 28-day window ending today in Asia/Kolkata', () => {
  assert.equal(RATINGS_WINDOW_DAYS, 28);
  assert.equal(RATINGS_WINDOW_LABEL, 'Last 4 weeks');

  // 28 days ending 2026-12-26 -> 2026-11-29 .. 2026-12-26 (inclusive)
  assert.deepEqual(getIstLastDaysBounds(SAT_1400_IST), {
    startDateIso: '2026-11-29',
    endDateIso: '2026-12-26',
  });

  // Sunday 2026-12-27 19:00 UTC == Monday 2026-12-28 00:30 IST
  const monEarlyIst = new Date('2026-12-27T19:00:00Z');
  assert.deepEqual(getIstLastDaysBounds(monEarlyIst, 28), {
    startDateIso: '2026-12-01',
    endDateIso: '2026-12-28',
  });
});

test('getLatestStartedSlotToday returns the latest meal started today in Asia/Kolkata', () => {
  // 2026-12-26 07:00 IST (01:30 UTC) -> before breakfast starts at 07:30
  assert.equal(getLatestStartedSlotToday(new Date('2026-12-26T01:30:00Z')), null);

  // 2026-12-26 08:00 IST (02:30 UTC) -> breakfast
  const morning = getLatestStartedSlotToday(new Date('2026-12-26T02:30:00Z'));
  assert.equal(morning?.dateIso, '2026-12-26');
  assert.equal(morning?.mealId, 'breakfast');

  // 2026-12-26 14:00 IST -> lunch
  const afternoon = getLatestStartedSlotToday(SAT_1400_IST);
  assert.equal(afternoon?.dateIso, '2026-12-26');
  assert.equal(afternoon?.mealId, 'lunch');

  // 2026-12-26 20:00 IST (14:30 UTC) -> dinner
  const evening = getLatestStartedSlotToday(new Date('2026-12-26T14:30:00Z'));
  assert.equal(evening?.dateIso, '2026-12-26');
  assert.equal(evening?.mealId, 'dinner');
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

test('validateRatingDraft rejects future meals, out-of-week dates, and bad scores', () => {
  const futureDinner = validateRatingDraft(
    { dateIso: '2026-12-26', mealId: 'dinner', floorId: 'floor-1', score: 4 },
    SAT_1400_IST,
  );
  assert.equal(futureDinner.ok, false);

  const lastWeekLunch = validateRatingDraft(
    { dateIso: '2026-12-20', mealId: 'lunch', floorId: 'floor-1', score: 4 },
    SAT_1400_IST,
  );
  assert.equal(lastWeekLunch.ok, false);

  const badScore = validateRatingDraft(
    { dateIso: '2026-12-26', mealId: 'lunch', floorId: 'floor-1', score: 4.5 },
    SAT_1400_IST,
  );
  assert.equal(badScore.ok, false);

  const startedLunch = validateRatingDraft(
    { dateIso: '2026-12-26', mealId: 'lunch', floorId: 'floor-1', score: 5 },
    SAT_1400_IST,
  );
  assert.equal(startedLunch.ok, true);

  const slots = getWeekMealSlots(SAT_1400_IST);
  assert.equal(slots.length, 21);
  assert.equal(slots.filter((s) => s.dateIso === '2026-12-27' && s.started).length, 0);
});

test('makeRatingDocId and buildRatingPayload match exact Firestore path and 4 client fields', () => {
  const docId = makeRatingDocId('anonUid42', '2026-12-26', 'lunch');
  assert.equal(docId, 'anonUid42_2026-12-26_lunch');
  assert.equal(isOwnedRatingDocId(docId, 'anonUid42', '2026-12-26', 'lunch'), true);
  assert.equal(isOwnedRatingDocId(docId, 'otherUid', '2026-12-26', 'lunch'), false);

  const payload = buildRatingPayload({
    floorId: 'floor-2',
    mealId: 'lunch',
    dateIso: '2026-12-26',
    score: 5,
  });
  assert.deepEqual(Object.keys(payload).sort(), ['dateIso', 'floorId', 'mealId', 'score']);
  assert.equal('note' in payload, false);
});

test('parseFirestoreRatingDoc validates rating shape strictly and drops invalid docs', () => {
  const valid = parseFirestoreRatingDoc(
    'uid1_2026-12-26_lunch',
    { floorId: 'floor-4', mealId: 'lunch', dateIso: '2026-12-26', score: 4 },
    '2026-12-26T08:30:00Z',
  );
  assert.deepEqual(valid, {
    id: 'uid1_2026-12-26_lunch',
    floorId: 'floor-4',
    mealId: 'lunch',
    dateIso: '2026-12-26',
    score: 4,
    updatedAt: '2026-12-26T08:30:00Z',
  });

  // Bad floorId
  assert.equal(
    parseFirestoreRatingDoc('id1', { floorId: 'floor-9', mealId: 'lunch', dateIso: '2026-12-26', score: 4 }, null),
    null,
  );
  // Float / out-of-range score
  assert.equal(
    parseFirestoreRatingDoc('id2', { floorId: 'floor-0', mealId: 'lunch', dateIso: '2026-12-26', score: 3.5 }, null),
    null,
  );
  assert.equal(
    parseFirestoreRatingDoc('id3', { floorId: 'floor-0', mealId: 'lunch', dateIso: '2026-12-26', score: 6 }, null),
    null,
  );
  // Bad meal / dateIso
  assert.equal(
    parseFirestoreRatingDoc('id4', { floorId: 'floor-0', mealId: 'brunch', dateIso: '2026-12-26', score: 3 }, null),
    null,
  );
  assert.equal(
    parseFirestoreRatingDoc('id5', { floorId: 'floor-0', mealId: 'lunch', dateIso: '26-12-2026', score: 3 }, null),
    null,
  );
});

test('upsertVoteRecord strictly replaces existing vote for same date + meal even if floor changes', () => {
  const first = upsertVoteRecord(
    {},
    { dateIso: '2026-12-26', mealId: 'lunch', floorId: 'floor-0', score: 3 },
    '2026-12-26T08:30:00Z',
    'u1_2026-12-26_lunch',
  );
  assert.equal(Object.keys(first.next).length, 1);
  assert.equal(first.replaced, false);
  assert.equal(first.record.id, 'u1_2026-12-26_lunch');

  const second = upsertVoteRecord(
    first.next,
    { dateIso: '2026-12-26', mealId: 'lunch', floorId: 'floor-3', score: 5 },
    '2026-12-26T08:35:00Z',
    'u1_2026-12-26_lunch',
  );
  assert.equal(Object.keys(second.next).length, 1);
  assert.equal(second.replaced, true);
  assert.equal(second.previousFloorId, 'floor-0');
  assert.equal(second.record.floorId, 'floor-3');
  assert.equal(second.record.score, 5);
  assert.equal('note' in second.record, false);
});

test('threshold hides average below MIN_RATINGS and reveals it at MIN_RATINGS', () => {
  const fourVotes: RatingRecord[] = [1, 2, 3, 4].map((i) => ({
    id: `v${i}`,
    dateIso: `2026-12-2${i}`,
    mealId: 'breakfast',
    floorId: 'floor-0',
    score: 5,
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
      updatedAt: '2026-12-25T08:00:00Z',
    },
  ];
  const atThreshold = computeMealSummary(fiveVotes, 'breakfast');
  assert.equal(atThreshold.hasEnough, true);
  assert.equal(atThreshold.average, 4.8);
});

test('floor verdict enforces >= 2 qualifying meals and never ranks ties as best or worst', () => {
  const mk = (
    prefix: string,
    floorId: string,
    mealId: 'breakfast' | 'lunch' | 'dinner',
    scores: number[],
  ): RatingRecord[] =>
    scores.map((score, i) => ({
      id: `${prefix}-${i}`,
      dateIso: `2026-12-2${(i % 5) + 1}`,
      mealId,
      floorId,
      score,
      updatedAt: '2026-12-25T08:00:00Z',
    }));

  const fixtureRatings: RatingRecord[] = [
    // Ground floor: breakfast 4.6, lunch 4.2, dinner 3.0 -> clear best & worst
    ...mk('g-b', 'floor-0', 'breakfast', [5, 4, 5, 5, 4]),
    ...mk('g-l', 'floor-0', 'lunch', [4, 4, 5, 4, 4]),
    ...mk('g-d', 'floor-0', 'dinner', [3, 3, 2, 4, 3]),
    // 2nd floor: all 3 meals tied at 4.0 -> no best or worst
    ...mk('s-b', 'floor-2', 'breakfast', [4, 4, 4, 4, 4]),
    ...mk('s-l', 'floor-2', 'lunch', [4, 4, 4, 4, 4]),
    ...mk('s-d', 'floor-2', 'dinner', [4, 4, 4, 4, 4]),
    // 3rd floor: only 3 total votes -> below threshold, no score
    ...mk('t-b', 'floor-3', 'breakfast', [5]),
    ...mk('t-l', 'floor-3', 'lunch', [3]),
    ...mk('t-d', 'floor-3', 'dinner', [4]),
  ];

  const ground = computeFloorVerdict(fixtureRatings, FLOORS[0]);
  assert.equal(ground.bestMeal?.mealId, 'breakfast');
  assert.equal(ground.worstMeal?.mealId, 'dinner');

  const second = computeFloorVerdict(fixtureRatings, FLOORS[2]);
  assert.equal(second.isTiedAcrossQualifying, true);
  assert.equal(second.bestMeal, null);
  assert.equal(second.worstMeal, null);

  const third = computeFloorVerdict(fixtureRatings, FLOORS[3]);
  assert.equal(third.total.hasEnough, false);
  assert.equal(third.total.average, null);
  assert.equal(third.total.statusText, 'Not enough ratings yet (3 of 5)');
  assert.equal(BE_FIRST_TO_RATE_TEXT, 'Be one of the first to rate');

  // Partial tie at the top: two meals tied at 4.5, one at 3.0 -> bestMeal MUST be null, worstMeal = dinner
  const partialTie: RatingRecord[] = [
    ...mk('pt-b', 'floor-0', 'breakfast', [5, 4, 5, 4, 5]),
    ...mk('pt-l', 'floor-0', 'lunch', [5, 4, 5, 4, 5]),
    ...mk('pt-d', 'floor-0', 'dinner', [3, 3, 3, 3, 3]),
  ];
  const ptVerdict = computeFloorVerdict(partialTie, FLOORS[0]);
  assert.equal(ptVerdict.bestMeal, null);
  assert.equal(ptVerdict.worstMeal?.mealId, 'dinner');
});

test('classifyFirebaseError distinguishes offline, disabled anonymous auth, permission denied, and quota', () => {
  assert.equal(classifyFirebaseError({ code: 'unavailable', message: 'Network down' }).kind, 'offline');
  assert.equal(classifyFirebaseError(new Error('the client is offline')).kind, 'offline');

  const anonErr = classifyFirebaseError({ code: 'auth/operation-not-allowed' });
  assert.equal(anonErr.kind, 'error');
  assert.match(anonErr.message, /anonymous sign-in/i);

  const permErr = classifyFirebaseError(new Error('Missing or insufficient permissions'));
  assert.equal(permErr.kind, 'error');
  assert.match(permErr.message, /access was denied/i);

  const quotaErr = classifyFirebaseError(new Error('Quota exceeded'));
  assert.equal(quotaErr.kind, 'error');
  assert.match(quotaErr.message, /quota/i);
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

test('formatMealStartTime12h formats IST start times for all three meals', () => {
  assert.equal(formatMealStartTime12h('breakfast'), '7:30 AM');
  assert.equal(formatMealStartTime12h('lunch'), '12:30 PM');
  assert.equal(formatMealStartTime12h('dinner'), '7:30 PM');
});

test('getRatingSubmitState handles start of week, unstarted meals, unselected scores, and existing votes', () => {
  assert.deepEqual(
    getRatingSubmitState({
      isSaving: false,
      syncState: 'ready',
      hasAnyStartedThisWeek: false,
      activeSlotStarted: false,
      activeSlotMealId: 'breakfast',
      effectiveScore: null,
      hasExistingVote: false,
    }),
    { disabled: true, label: 'Ratings open Monday at 7:30 AM' },
  );

  assert.deepEqual(
    getRatingSubmitState({
      isSaving: false,
      syncState: 'ready',
      hasAnyStartedThisWeek: true,
      activeSlotStarted: false,
      activeSlotMealId: 'dinner',
      effectiveScore: 4,
      hasExistingVote: false,
    }),
    { disabled: true, label: 'Opens at 7:30 PM' },
  );

  assert.deepEqual(
    getRatingSubmitState({
      isSaving: false,
      syncState: 'ready',
      hasAnyStartedThisWeek: true,
      activeSlotStarted: true,
      activeSlotMealId: 'lunch',
      effectiveScore: null,
      hasExistingVote: false,
    }),
    { disabled: true, label: 'Pick a score' },
  );

  assert.deepEqual(
    getRatingSubmitState({
      isSaving: false,
      syncState: 'ready',
      hasAnyStartedThisWeek: true,
      activeSlotStarted: true,
      activeSlotMealId: 'lunch',
      effectiveScore: 4,
      hasExistingVote: false,
    }),
    { disabled: false, label: 'Stamp rating' },
  );

  assert.deepEqual(
    getRatingSubmitState({
      isSaving: false,
      syncState: 'ready',
      hasAnyStartedThisWeek: true,
      activeSlotStarted: true,
      activeSlotMealId: 'lunch',
      effectiveScore: 3,
      hasExistingVote: true,
    }),
    { disabled: false, label: 'Replace rating' },
  );

  assert.deepEqual(
    getRatingSubmitState({
      isSaving: false,
      syncState: 'error',
      hasAnyStartedThisWeek: true,
      activeSlotStarted: true,
      activeSlotMealId: 'lunch',
      effectiveScore: 3,
      hasExistingVote: true,
    }),
    { disabled: true, label: 'Ratings unavailable' },
  );
});

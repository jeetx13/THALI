import { WEEKLY_MENU, type DayId } from '../data/menu';
import { getIstParts } from './ratings';

export type DragIntent = 'undecided' | 'horizontal' | 'vertical';

export interface BookTurnState {
  /** Currently displayed spread index (0 = Monday .. 6 = Sunday) */
  activeIndex: number;
  /** Target index queued for active or subsequent flips */
  targetIndex: number;
  /** Current flip transition in flight, or null when idle */
  turning: {
    fromIndex: number;
    toIndex: number;
    direction: 'forward' | 'backward';
    /** Incremented on each turn so rapid sequential flips trigger clean animations */
    turnId: number;
  } | null;
  nextTurnId: number;
}

export const DRAG_DECISION_PX = 12;
export const DRAG_HORIZONTAL_RATIO = 1.45;
export const DRAG_COMMIT_PX = 48;

export function clampDayIndex(index: number, count: number = WEEKLY_MENU.length): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.round(index)));
}

export function getDayIndexFromId(dayId: DayId): number {
  const idx = WEEKLY_MENU.findIndex((d) => d.id === dayId);
  return idx >= 0 ? idx : 0;
}

/**
 * Resolves today's menu book spread index strictly using Asia/Kolkata calendar date.
 */
export function getTodayDayIndexIst(now: Date): number {
  const { weekday } = getIstParts(now);
  return getDayIndexFromId(weekday);
}

export function createInitialBookState(initialIndex: number): BookTurnState {
  const clamped = clampDayIndex(initialIndex);
  return {
    activeIndex: clamped,
    targetIndex: clamped,
    turning: null,
    nextTurnId: 1,
  };
}

/**
 * Decides whether a pointer movement is clearly horizontal (page turn) or vertical (scroll).
 * Biases strictly toward vertical scrolling so vertical swipes never turn pages or get blocked.
 */
export function classifyDragIntent(dx: number, dy: number): DragIntent {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (Math.hypot(dx, dy) < DRAG_DECISION_PX) return 'undecided';
  if (absX >= absY * DRAG_HORIZONTAL_RATIO) return 'horizontal';
  return 'vertical';
}

export function shouldCommitDragTurn(intent: DragIntent, dx: number): 'forward' | 'backward' | null {
  if (intent !== 'horizontal') return null;
  if (Math.abs(dx) < DRAG_COMMIT_PX) return null;
  return dx < 0 ? 'forward' : 'backward';
}

/**
 * Pure monotonic state machine for 3D page turns.
 * Rapid taps update `targetIndex` safely without spawning overlapping flips or corrupting page order.
 */
export function requestBookIndex(
  state: BookTurnState,
  desiredIndex: number,
  reducedMotion = false,
): BookTurnState {
  const clampedTarget = clampDayIndex(desiredIndex);

  if (reducedMotion) {
    return {
      activeIndex: clampedTarget,
      targetIndex: clampedTarget,
      turning: null,
      nextTurnId: state.nextTurnId,
    };
  }

  // If already idle on target, nothing to do
  if (!state.turning && clampedTarget === state.activeIndex) {
    return state;
  }

  // If a turn is already in flight, queue the final destination monotonically
  if (state.turning) {
    return {
      ...state,
      targetIndex: clampedTarget,
    };
  }

  const direction = clampedTarget > state.activeIndex ? 'forward' : 'backward';
  return {
    activeIndex: state.activeIndex,
    targetIndex: clampedTarget,
    turning: {
      fromIndex: state.activeIndex,
      toIndex: clampedTarget,
      direction,
      turnId: state.nextTurnId,
    },
    nextTurnId: state.nextTurnId + 1,
  };
}

export function requestBookStep(
  state: BookTurnState,
  delta: 1 | -1,
  reducedMotion = false,
): BookTurnState {
  // Base step off targetIndex so rapid taps accumulate cleanly instead of getting dropped
  return requestBookIndex(state, state.targetIndex + delta, reducedMotion);
}

/**
 * Advances the state machine when a CSS 3D turn finishes.
 * If more taps arrived while flipping, immediately kicks off the next single clean turn.
 */
export function completeBookTurn(state: BookTurnState): BookTurnState {
  if (!state.turning) return state;

  const landedIndex = state.turning.toIndex;
  const remainingTarget = state.targetIndex;

  if (remainingTarget === landedIndex) {
    return {
      activeIndex: landedIndex,
      targetIndex: landedIndex,
      turning: null,
      nextTurnId: state.nextTurnId,
    };
  }

  const nextDirection = remainingTarget > landedIndex ? 'forward' : 'backward';
  return {
    activeIndex: landedIndex,
    targetIndex: remainingTarget,
    turning: {
      fromIndex: landedIndex,
      toIndex: remainingTarget,
      direction: nextDirection,
      turnId: state.nextTurnId,
    },
    nextTurnId: state.nextTurnId + 1,
  };
}

/**
 * Maps a live horizontal drag distance to a subtle page-corner lift angle (0..26 deg)
 * so the user feels responsive paper before releasing.
 */
export function computeDragPreviewDeg(
  intent: DragIntent,
  dx: number,
  activeIndex: number,
  count: number = WEEKLY_MENU.length,
): number {
  if (intent !== 'horizontal') return 0;
  if (dx < 0 && activeIndex >= count - 1) return 0;
  if (dx > 0 && activeIndex <= 0) return 0;
  const ratio = Math.max(-1, Math.min(1, dx / 240));
  return ratio * 24;
}

/**
 * Ensures the front & back faces of a turning sheet are never left inverted or ambiguous.
 * For forward turn (right->left): front is current right page, back is next left page.
 * For backward turn (left->right): front is current left page, back is previous right page.
 */
export function getFlippingSheetIndices(turning: NonNullable<BookTurnState['turning']>) {
  return {
    baseLeftIndex: turning.direction === 'forward' ? turning.fromIndex : turning.toIndex,
    baseRightIndex: turning.direction === 'forward' ? turning.toIndex : turning.fromIndex,
    sheetFrontIndex: turning.fromIndex,
    sheetBackIndex: turning.toIndex,
    hingeSide: turning.direction === 'forward' ? ('left' as const) : ('right' as const),
    endRotateDeg: turning.direction === 'forward' ? -180 : 180,
  };
}

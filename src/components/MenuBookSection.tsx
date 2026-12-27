import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import {
  CREAM,
  DAY_BOOK_THEMES,
  MEAL_ORDER,
  MEALS,
  PLATE_CORNER_CLIP,
  RATING_DISCLAIMER,
  WEEKLY_MENU,
  type MealId,
  type RatingRecord,
} from '../data/menu';
import {
  computeMealSummary,
  formatShortIstDate,
  getWeekMealSlots,
  RATINGS_WINDOW_LABEL,
  type RatingsSyncState,
  type ThresholdSummary,
} from '../utils/ratings';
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
  type BookTurnState,
  type DragIntent,
} from '../utils/menuBook';

interface MenuBookSectionProps {
  now: Date;
  activeRecords: RatingRecord[];
  syncState: RatingsSyncState;
  demoMode: boolean;
  onToggleDemo: () => void;
  onRateMeal: (mealId: MealId) => void;
  reducedMotion: boolean;
  isKeyboardActive: boolean;
}

const SUNBURST_POINTS = (() => {
  const spikes = 16;
  const cx = 100;
  const cy = 100;
  const outerR = 96;
  const innerR = 72;
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI * i) / spikes - Math.PI / 2;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
  }
  return pts.join(' ');
})();

function LeftSpreadPage({
  dayIndex,
  dateIso,
  isToday,
}: {
  dayIndex: number;
  dateIso: string;
  isToday: boolean;
}) {
  const day = WEEKLY_MENU[dayIndex];
  const theme = DAY_BOOK_THEMES[day.id];

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between overflow-hidden px-7 lg:px-9 py-7 lg:py-8 menu-page-left-shade"
      style={{
        backgroundColor: theme.leftBg,
        color: theme.headlineColor,
        borderLeft: `10px solid ${theme.leftEdge}`,
        borderTop: `6px solid ${theme.leftEdge}`,
        borderBottom: `6px solid ${theme.leftEdge}`,
      }}
    >
      {/* Top quiet label */}
      <div className="relative z-20 flex items-center justify-between gap-2">
        <span
          className="text-xs md:text-[13px] font-bold uppercase tracking-[0.08em] opacity-85"
          style={{ color: theme.taglineColor }}
        >
          {formatShortIstDate(dateIso)} · {day.shortDay}
        </span>
        {isToday && (
          <span
            className="px-2.5 py-0.5 text-xs md:text-[13px] font-bold uppercase tracking-[0.08em]"
            style={{
              backgroundColor: theme.headlineColor,
              color: theme.leftBg === '#E39A0B' || theme.leftBg === '#EC9A7E' || theme.leftBg === '#D88B38' ? '#FBE7C2' : '#4A0F12',
            }}
          >
            Today
          </span>
        )}
      </div>

      {/* Giant display day name */}
      <h3
        className="relative z-20 font-display uppercase leading-[0.86] tracking-[-0.015em] mt-2 select-none"
        style={{
          color: theme.headlineColor,
          fontSize: day.day.length > 7 ? 'clamp(2.8rem, 4.7vw, 4.1rem)' : 'clamp(3.3rem, 5.4vw, 4.7rem)',
        }}
      >
        {day.day}
      </h3>

      {/* Sunburst graphic + Hero dish transparent cut-out */}
      <div className="relative flex-1 flex items-center justify-center my-2 min-h-[210px]">
        <svg
          viewBox="0 0 200 200"
          className="pointer-events-none absolute w-[82%] max-w-[300px] h-auto"
          aria-hidden="true"
        >
          <polygon points={SUNBURST_POINTS} fill={theme.starburstColor} />
        </svg>

        {/* Ground contact shadow seated under plate rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[19%] left-1/2 w-[66%] h-[24px]"
          style={{
            transform: 'translateX(-48%)',
            background:
              'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(30, 8, 4, 0.45) 0%, rgba(30, 8, 4, 0.16) 55%, transparent 88%)',
          }}
        />

        <img
          src={theme.heroFood.src}
          alt={theme.heroFood.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          className="relative z-10 w-[80%] max-w-[300px] h-auto pointer-events-none select-none"
          style={{ clipPath: theme.heroFood.clipPath }}
        />
      </div>

      {/* Bottom hero dish caption & tagline */}
      <div className="relative z-20" style={{ color: theme.taglineColor }}>
        <div className="text-xs md:text-[13px] font-bold uppercase tracking-[0.06em] opacity-85">
          Hero dish · {theme.heroDishName}
        </div>
        <p className="mt-0.5 text-[14px] leading-snug font-semibold max-w-[34ch]">
          {theme.tagline}
        </p>
      </div>
    </div>
  );
}

function RightSpreadPage({
  dayIndex,
  mealSummaries,
  syncState,
  demoMode,
  onRateMeal,
}: {
  dayIndex: number;
  mealSummaries: Record<MealId, ThresholdSummary>;
  syncState: RatingsSyncState;
  demoMode: boolean;
  onRateMeal: (mealId: MealId) => void;
}) {
  const day = WEEKLY_MENU[dayIndex];
  const theme = DAY_BOOK_THEMES[day.id];

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between overflow-hidden px-6 lg:px-8 py-6 lg:py-7 menu-page-cream menu-page-right-shade text-[#4A0F12]"
      style={{
        borderTop: `6px solid ${theme.leftEdge}`,
        borderBottom: `6px solid ${theme.leftEdge}`,
        borderRight: `6px solid ${theme.leftEdge}`,
      }}
    >
      {/* Top row: subtitle + demo badge + page number */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#4A0F12]/15">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs md:text-[13px] font-bold uppercase tracking-[0.05em] text-[#4A0F12]/80">
            {day.day} menu
          </span>
          {demoMode && (
            <span className="px-2 py-0.5 bg-[#E39A0B] text-[#4A0F12] text-xs md:text-[13px] font-bold uppercase tracking-[0.06em]">
              SAMPLE DATA
            </span>
          )}
        </div>
        <span
          className="font-display text-2xl leading-none tabular-nums"
          style={{ color: theme.leftEdge }}
          aria-label={`Page ${dayIndex + 1} of 7`}
        >
          {dayIndex + 1}
        </span>
      </div>

      {/* Meal rows: Breakfast, Lunch, Dinner with dishes & threshold-gated rating */}
      <div className="flex-1 flex flex-col justify-evenly divide-y divide-[#4A0F12]/14 my-1">
        {MEAL_ORDER.map((mealId) => {
          const meal = MEALS[mealId];
          const dishes = day[mealId];
          const thumb = theme.mealThumbs[mealId];
          const summary = mealSummaries[mealId];

          return (
            <div
              key={`${day.id}-${mealId}`}
              className="flex items-center gap-3.5 py-3"
            >
              {/* Transparent food thumbnail only when this meal has a matching photo */}
              {thumb && (
                <div className="relative w-[82px] lg:w-[92px] h-[64px] shrink-0 flex items-center justify-center overflow-visible">
                  <img
                    src={thumb.src}
                    alt={thumb.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={`w-full h-full object-contain pointer-events-none select-none ${
                      thumb.padded
                        ? thumb.src.includes('-bowl.')
                          ? 'scale-[1.75]'
                          : thumb.src.includes('-glass.')
                            ? 'scale-[1.45]'
                            : ''
                        : ''
                    }`}
                    style={thumb.clipPath ? { clipPath: thumb.clipPath } : undefined}
                  />
                </div>
              )}

              {/* Dishes & window */}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <h4 className="font-display text-[1.25rem] leading-none text-[#360A0D]">
                    {meal.label}
                  </h4>
                  <span className="text-xs md:text-[13px] font-semibold text-[#4A0F12]/75">
                    {meal.servingWindow}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-[#4A0F12]/90">
                  {dishes.join(', ')}
                </p>

                {/* Rating readout matching exact threshold & labels as Hero & Floor Verdict */}
                <div className="mt-1.5 flex items-center justify-between gap-2 flex-wrap">
                  {!demoMode && syncState !== 'ready' ? (
                    <span className="text-xs md:text-[13px] font-bold text-[#7D1209]">
                      {syncState === 'loading'
                        ? 'Loading ratings…'
                        : syncState === 'offline'
                          ? 'Offline — ratings paused'
                          : 'Ratings unavailable'}
                    </span>
                  ) : summary.hasEnough && summary.average !== null ? (
                    <span className="inline-flex items-center gap-1 text-xs md:text-[13px] font-bold text-[#360A0D] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#BF2413] text-[#BF2413]" aria-hidden="true" />
                      <span>
                        {summary.average.toFixed(1)} out of 5 · {summary.count} ratings · {RATINGS_WINDOW_LABEL}
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs md:text-[13px] font-bold text-[#7D1209]">
                      {summary.statusText}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onRateMeal(mealId)}
                    className="text-xs md:text-[13px] font-bold uppercase tracking-[0.04em] underline underline-offset-2 text-[#4A0F12] hover:text-[#BF2413] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
                  >
                    Rate
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom quiet disclaimer */}
      <p className="pt-2.5 border-t border-[#4A0F12]/15 text-[13px] font-semibold leading-snug text-[#4A0F12]/90">
        {RATING_DISCLAIMER}
      </p>
    </div>
  );
}

function MobileSinglePage({
  dayIndex,
  dateIso,
  isToday,
  mealSummaries,
  syncState,
  demoMode,
  onRateMeal,
}: {
  dayIndex: number;
  dateIso: string;
  isToday: boolean;
  mealSummaries: Record<MealId, ThresholdSummary>;
  syncState: RatingsSyncState;
  demoMode: boolean;
  onRateMeal: (mealId: MealId) => void;
}) {
  const day = WEEKLY_MENU[dayIndex];
  const theme = DAY_BOOK_THEMES[day.id];

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden menu-page-cream text-[#4A0F12]"
      style={{
        border: `5px solid ${theme.leftEdge}`,
      }}
    >
      {/* Compact colored day header + hero dish */}
      <div
        className="relative px-3.5 pt-2.5 pb-2 flex items-center justify-between gap-2 overflow-hidden"
        style={{ backgroundColor: theme.leftBg, color: theme.headlineColor }}
      >
        <div className="min-w-0 z-10">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="text-[12px] font-bold uppercase tracking-[0.04em] opacity-95"
              style={{ color: theme.taglineColor }}
            >
              {formatShortIstDate(dateIso)} · Page {dayIndex + 1}/7
            </span>
            {isToday && (
              <span
                className="px-1.5 py-0.5 text-[12px] font-bold uppercase tracking-[0.04em]"
                style={{
                  backgroundColor: theme.headlineColor,
                  color: theme.leftBg === '#E39A0B' || theme.leftBg === '#EC9A7E' || theme.leftBg === '#D88B38' ? '#FBE7C2' : '#4A0F12',
                }}
              >
                Today
              </span>
            )}
          </div>
          <h3 className="font-display uppercase text-[2rem] leading-[0.88] mt-0.5">
            {day.day}
          </h3>
          <p
            className="text-[12px] font-semibold leading-snug mt-0.5"
            style={{ color: theme.taglineColor }}
          >
            Hero: {theme.heroDishName}
          </p>
        </div>

        <div className="relative w-[96px] shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute w-[98px] h-[98px]"
            aria-hidden="true"
          >
            <polygon points={SUNBURST_POINTS} fill={theme.starburstColor} />
          </svg>
          <img
            src={theme.heroFood.src}
            alt={theme.heroFood.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            className="relative z-10 w-[90px] h-auto pointer-events-none select-none"
            style={{ clipPath: theme.heroFood.clipPath }}
          />
        </div>
      </div>

      {/* Meal rows */}
      <div className="flex-1 flex flex-col justify-between px-3.5 py-1.5 divide-y divide-[#4A0F12]/14">
        {demoMode && (
          <div className="pb-1.5">
            <span className="inline-block px-2 py-0.5 bg-[#E39A0B] text-[#4A0F12] text-[12px] font-bold uppercase tracking-[0.05em]">
              SAMPLE DATA
            </span>
          </div>
        )}

        {MEAL_ORDER.map((mealId) => {
          const meal = MEALS[mealId];
          const dishes = day[mealId];
          const thumb = theme.mealThumbs[mealId];
          const summary = mealSummaries[mealId];

          return (
            <div key={`${day.id}-${mealId}`} className="flex items-center gap-2.5 py-2">
              {thumb && (
                <div className="w-[54px] h-[44px] shrink-0 flex items-center justify-center overflow-visible">
                  <img
                    src={thumb.src}
                    alt={thumb.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={`w-full h-full object-contain pointer-events-none select-none ${
                      thumb.padded
                        ? thumb.src.includes('-bowl.')
                          ? 'scale-[1.75]'
                          : thumb.src.includes('-glass.')
                            ? 'scale-[1.45]'
                            : ''
                        : ''
                    }`}
                    style={thumb.clipPath ? { clipPath: thumb.clipPath } : undefined}
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-display text-[1.1rem] leading-none text-[#360A0D]">
                    {meal.label}
                  </h4>
                  <button
                    type="button"
                    onClick={() => onRateMeal(mealId)}
                    className="inline-flex items-center justify-end min-w-[44px] min-h-[44px] -my-2.5 text-[12px] font-bold uppercase underline underline-offset-2 text-[#4A0F12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
                  >
                    Rate
                  </button>
                </div>
                <p className="mt-0.5 text-[12px] leading-snug text-[#4A0F12]/90">
                  {dishes.join(', ')}
                </p>
                <div className="mt-1">
                  {!demoMode && syncState !== 'ready' ? (
                    <span className="text-[12px] font-bold text-[#7D1209]">
                      {syncState === 'loading'
                        ? 'Loading ratings…'
                        : syncState === 'offline'
                          ? 'Offline'
                          : 'Ratings unavailable'}
                    </span>
                  ) : summary.hasEnough && summary.average !== null ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#360A0D] tabular-nums">
                      <Star className="w-3 h-3 fill-[#BF2413] text-[#BF2413]" aria-hidden="true" />
                      <span>
                        {summary.average.toFixed(1)} out of 5 · {summary.count} ratings · {RATINGS_WINDOW_LABEL}
                      </span>
                    </span>
                  ) : (
                    <span className="text-[12px] font-bold text-[#7D1209]">
                      {summary.statusText}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <p className="pt-2 text-[13px] font-semibold leading-snug text-[#4A0F12]/90">
          {RATING_DISCLAIMER}
        </p>
      </div>
    </div>
  );
}

/**
 * Printed weekly menu book resting on a warm wooden mess table.
 * Features double-sided CSS 3D page turns (zero mirroring, zero bleed-through),
 * horizontal-only swipe/drag with touch-action: pan-y, queued rapid-tap safety,
 * single-page mobile view, reduced-motion fade, and IST today default.
 */
export function MenuBookSection({
  now,
  activeRecords,
  syncState,
  demoMode,
  onToggleDemo,
  onRateMeal,
  reducedMotion,
  isKeyboardActive,
}: MenuBookSectionProps) {
  const todayIndex = useMemo(() => getTodayDayIndexIst(now), [now]);
  const weekDates = useMemo(() => {
    const slots = getWeekMealSlots(now);
    const seen = new Map<string, string>();
    for (const s of slots) {
      if (!seen.has(s.dayId)) seen.set(s.dayId, s.dateIso);
    }
    return WEEKLY_MENU.map((d) => seen.get(d.id) ?? '');
  }, [now]);

  const mealSummaries = useMemo<Record<MealId, ThresholdSummary>>(
    () => ({
      breakfast: computeMealSummary(activeRecords, 'breakfast'),
      lunch: computeMealSummary(activeRecords, 'lunch'),
      dinner: computeMealSummary(activeRecords, 'dinner'),
    }),
    [activeRecords],
  );

  const [bookState, setBookState] = useState<BookTurnState>(() =>
    createInitialBookState(todayIndex),
  );
  const [turnArmed, setTurnArmed] = useState<boolean>(false);
  const [dragPreviewDeg, setDragPreviewDeg] = useState<number>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const pointerState = useRef<{
    id: number;
    startX: number;
    startY: number;
    lastDx: number;
    intent: DragIntent;
  } | null>(null);

  const currentDisplayIndex = bookState.turning ? bookState.targetIndex : bookState.activeIndex;
  const activeDay = WEEKLY_MENU[currentDisplayIndex];
  const turning = bookState.turning;
  const queuedMore = Boolean(turning && bookState.targetIndex !== turning.toIndex);
  const turnDurationMs = queuedMore ? 260 : 540;

  // Arm CSS 3D rotation on next animation frame so browser interpolates smoothly from 0 -> ±180deg
  useEffect(() => {
    if (!turning) {
      setTurnArmed(false);
      return;
    }
    setTurnArmed(false);
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setTurnArmed(true);
      });
    });

    // Safety timer guarantees completion even if transitionend is skipped in background/software rendering
    const timer = window.setTimeout(() => {
      setBookState((curr) =>
        curr.turning?.turnId === turning.turnId ? completeBookTurn(curr) : curr,
      );
    }, turnDurationMs + 90);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [turning?.turnId, turnDurationMs]);

  const handleTurnTo = useCallback(
    (index: number) => {
      setBookState((curr) => requestBookIndex(curr, index, reducedMotion));
    },
    [reducedMotion],
  );

  const handleStep = useCallback(
    (delta: 1 | -1) => {
      setBookState((curr) => requestBookStep(curr, delta, reducedMotion));
    },
    [reducedMotion],
  );

  const handleSheetTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName !== 'transform' || !turning) return;
    setBookState((curr) =>
      curr.turning?.turnId === turning.turnId ? completeBookTurn(curr) : curr,
    );
  };

  // Keyboard navigation when menu book section is in view or focused
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      const focusedInside = Boolean(
        sectionRef.current && target && sectionRef.current.contains(target),
      );
      if (!isKeyboardActive && !focusedInside) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleStep(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isKeyboardActive, handleStep]);

  // Horizontal-only drag / swipe handler (touch-action: pan-y ensures vertical scroll is NEVER blocked)
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button, a, input')) return;
    pointerState.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastDx: 0,
      intent: 'undecided',
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerState.current;
    if (!st || st.id !== event.pointerId) return;
    const dx = event.clientX - st.startX;
    const dy = event.clientY - st.startY;
    st.lastDx = dx;

    if (st.intent === 'undecided') {
      const decision = classifyDragIntent(dx, dy);
      if (decision === 'vertical') {
        // Immediately drop gesture so vertical scrolling runs smoothly
        pointerState.current = null;
        setDragPreviewDeg(0);
        return;
      }
      st.intent = decision;
    }

    if (st.intent === 'horizontal' && !reducedMotion && !turning) {
      setDragPreviewDeg(computeDragPreviewDeg(st.intent, dx, bookState.activeIndex));
    }
  };

  const finishPointer = (event: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const st = pointerState.current;
    if (!st || st.id !== event.pointerId) return;
    pointerState.current = null;
    setDragPreviewDeg(0);

    if (cancelled) return;
    const dir = shouldCommitDragTurn(st.intent, st.lastDx);
    if (dir === 'forward') handleStep(1);
    else if (dir === 'backward') handleStep(-1);
  };

  const desktopSheet = turning ? getFlippingSheetIndices(turning) : null;

  return (
    <section
      ref={sectionRef}
      id="menu-book"
      data-testid="menu-book-section"
      data-active-day={activeDay.id}
      data-day-index={currentDisplayIndex}
      data-is-turning={turning ? 'true' : 'false'}
      aria-labelledby="menu-book-heading"
      className="relative w-full min-h-[100dvh] flex flex-col justify-between overflow-x-clip wood-table-surface pt-[calc(60px+env(safe-area-inset-top))] sm:pt-[calc(86px+env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-10 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-8 touch-pan-y select-none"
      style={{ color: CREAM }}
    >
      {/* Subtle grain + drifting warm leaf shadows across the wooden table */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="wall-grain absolute inset-0 opacity-[0.42]" />
        <svg
          className="leaf-sway-a absolute -top-10 -left-16 w-[44vw] max-w-[540px] opacity-[0.14]"
          viewBox="0 0 400 320"
          fill="#1D0B03"
        >
          <path d="M10 10 C80 20, 140 70, 190 120 C120 110, 60 75, 10 10 Z" />
          <path d="M70 0 C150 40, 210 110, 250 185 C175 160, 115 95, 70 0 Z" />
          <path d="M0 95 C75 100, 145 140, 200 190 C130 190, 55 150, 0 95 Z" />
        </svg>
        <svg
          className="leaf-sway-b absolute -bottom-16 -right-12 w-[40vw] max-w-[480px] opacity-[0.13]"
          viewBox="0 0 400 320"
          fill="#1D0B03"
        >
          <path d="M390 310 C310 295, 250 245, 205 190 C280 205, 340 245, 390 310 Z" />
          <path d="M330 320 C240 270, 185 205, 150 130 C225 160, 285 225, 330 320 Z" />
        </svg>
      </div>

      {/* Subtle flanking food props on wide desktop table edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute left-[-105px] top-[34%] w-[240px] z-10"
      >
        <img
          src="/food/opt/poha-plate.webp"
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-auto"
          style={{ clipPath: PLATE_CORNER_CLIP, transform: 'rotate(-14deg)' }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute right-[-118px] top-[18%] w-[270px] z-10"
      >
        <img
          src="/food/opt/indian-veg-thali.webp"
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-auto"
          style={{ clipPath: PLATE_CORNER_CLIP, transform: 'rotate(12deg)' }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute right-[-22px] bottom-[2%] w-[260px] z-10"
      >
        <img
          src="/food/opt/masala-chaas-glass.webp"
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-auto"
          style={{ clipPath: 'inset(14% 30% 28% 30%)', transform: 'rotate(-8deg)' }}
        />
      </div>

      {/* Top row: section title + Demo data switch (stays compact on mobile) */}
      <div className="relative z-20 max-w-[1040px] w-full mx-auto flex items-center justify-between gap-2 sm:gap-3 mb-2.5 sm:mb-5">
        <div className="min-w-0">
          <h2
            id="menu-book-heading"
            className="font-display text-[1.45rem] sm:text-3xl leading-none text-[#FBE7C2]"
          >
            Menu Book
          </h2>
          <p className="hidden sm:block mt-1 text-[13px] font-medium text-[#FBE7C2]/85">
            Swipe or drag a page sideways, or tap any day below.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {demoMode && (
            <span className="px-2.5 py-1 bg-[#E39A0B] text-[#4A0F12] text-xs md:text-[13px] font-bold tracking-[0.06em] uppercase shadow-[0_2px_0_#32090B]">
              SAMPLE DATA
            </span>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={demoMode}
            onClick={onToggleDemo}
            className="flex items-center gap-2 min-h-[44px] px-3 py-2 bg-[#FBE7C2] text-[#4A0F12] text-xs md:text-[13px] font-bold shadow-[0_3px_0_#32090B] hover:bg-[#FFF2D8] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2]"
          >
            <span>Demo data</span>
            <span
              className={`relative inline-flex w-8 h-4 items-center transition-colors ${
                demoMode ? 'bg-[#BF2413]' : 'bg-[#4A0F12]/25'
              }`}
              aria-hidden="true"
            >
              <span
                className={`inline-block w-3 h-3 bg-[#FBE7C2] transition-transform ${
                  demoMode ? 'translate-x-[17px]' : 'translate-x-[2px]'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Book Stage (Desktop 2-page spread with CSS 3D flip | Mobile 1-page card) */}
      <div
        className="relative z-20 flex-1 flex items-center justify-center w-full touch-pan-y"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
      >
        {/* DESKTOP: Open two-page printed book */}
        <div
          className="hidden md:block relative w-full max-w-[980px] lg:max-w-[1040px] h-[520px] lg:h-[570px] menu-book-stage"
          role="region"
          aria-label={`Menu book open on ${activeDay.day}`}
        >
          <div className="relative w-full h-full grid grid-cols-2 menu-book-shadow">
            {/* Base Left Page */}
            <div className="relative w-full h-full overflow-hidden">
              <LeftSpreadPage
                dayIndex={desktopSheet ? desktopSheet.baseLeftIndex : bookState.activeIndex}
                dateIso={weekDates[desktopSheet ? desktopSheet.baseLeftIndex : bookState.activeIndex]}
                isToday={(desktopSheet ? desktopSheet.baseLeftIndex : bookState.activeIndex) === todayIndex}
              />
            </div>

            {/* Base Right Page */}
            <div className="relative w-full h-full overflow-hidden">
              <RightSpreadPage
                dayIndex={desktopSheet ? desktopSheet.baseRightIndex : bookState.activeIndex}
                mealSummaries={mealSummaries}
                syncState={syncState}
                demoMode={demoMode}
                onRateMeal={onRateMeal}
              />
            </div>

            {/* Center spine crease shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 w-[18px] -translate-x-1/2 z-30"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(28,8,4,0.34) 48%, rgba(255,244,220,0.22) 52%, rgba(28,8,4,0.28) 58%, transparent 100%)',
              }}
            />

            {/* Subtle drag-preview lift sheet when idle & dragging horizontally */}
            {!turning && dragPreviewDeg !== 0 && !reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/2 z-40"
                style={{
                  left: dragPreviewDeg < 0 ? '50%' : '0%',
                  transformOrigin: dragPreviewDeg < 0 ? 'left center' : 'right center',
                  transform: `rotateY(${dragPreviewDeg}deg)`,
                  boxShadow:
                    dragPreviewDeg < 0
                      ? '-10px 0 24px rgba(20,6,4,0.25)'
                      : '10px 0 24px rgba(20,6,4,0.25)',
                }}
              >
                <div className="w-full h-full menu-book-face">
                  {dragPreviewDeg < 0 ? (
                    <RightSpreadPage
                      dayIndex={bookState.activeIndex}
                      mealSummaries={mealSummaries}
                      syncState={syncState}
                      demoMode={demoMode}
                      onRateMeal={onRateMeal}
                    />
                  ) : (
                    <LeftSpreadPage
                      dayIndex={bookState.activeIndex}
                      dateIso={weekDates[bookState.activeIndex]}
                      isToday={bookState.activeIndex === todayIndex}
                    />
                  )}
                </div>
              </div>
            )}

            {/* Active CSS 3D double-sided flipping sheet (never mirrors, never bleeds through) */}
            {turning && desktopSheet && !reducedMotion && (
              <div
                key={turning.turnId}
                onTransitionEnd={handleSheetTransitionEnd}
                className="pointer-events-none absolute inset-y-0 w-1/2 z-40 menu-book-sheet"
                style={{
                  left: desktopSheet.hingeSide === 'left' ? '50%' : '0%',
                  transformOrigin:
                    desktopSheet.hingeSide === 'left' ? 'left center' : 'right center',
                  transform: `rotateY(${turnArmed ? desktopSheet.endRotateDeg : 0}deg)`,
                  transition: `transform ${turnDurationMs}ms cubic-bezier(0.26, 0.72, 0.22, 1)`,
                }}
              >
                {/* Front Face (faces user at 0deg, hidden past 90deg) */}
                <div className="absolute inset-0 menu-book-face">
                  {desktopSheet.hingeSide === 'left' ? (
                    <RightSpreadPage
                      dayIndex={desktopSheet.sheetFrontIndex}
                      mealSummaries={mealSummaries}
                      syncState={syncState}
                      demoMode={demoMode}
                      onRateMeal={onRateMeal}
                    />
                  ) : (
                    <LeftSpreadPage
                      dayIndex={desktopSheet.sheetFrontIndex}
                      dateIso={weekDates[desktopSheet.sheetFrontIndex]}
                      isToday={desktopSheet.sheetFrontIndex === todayIndex}
                    />
                  )}
                </div>

                {/* Back Face (pre-rotated 180deg so it faces user right-side-up after flip!) */}
                <div className="absolute inset-0 menu-book-face menu-book-face-back">
                  {desktopSheet.hingeSide === 'left' ? (
                    <LeftSpreadPage
                      dayIndex={desktopSheet.sheetBackIndex}
                      dateIso={weekDates[desktopSheet.sheetBackIndex]}
                      isToday={desktopSheet.sheetBackIndex === todayIndex}
                    />
                  ) : (
                    <RightSpreadPage
                      dayIndex={desktopSheet.sheetBackIndex}
                      mealSummaries={mealSummaries}
                      syncState={syncState}
                      demoMode={demoMode}
                      onRateMeal={onRateMeal}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PHONE: Single page at a time with crisp non-mirroring flip / reduced-motion fade */}
        <div
          className="block md:hidden relative w-full max-w-[340px] menu-book-stage"
          role="region"
          aria-label={`Menu page for ${activeDay.day}`}
        >
          {turning && !reducedMotion ? (
            <div className="relative w-full menu-book-shadow">
              {/* Underlying destination page */}
              <div className="w-full">
                <MobileSinglePage
                  dayIndex={turning.toIndex}
                  dateIso={weekDates[turning.toIndex]}
                  isToday={turning.toIndex === todayIndex}
                  mealSummaries={mealSummaries}
                  syncState={syncState}
                  demoMode={demoMode}
                  onRateMeal={onRateMeal}
                />
              </div>

              {/* Turning front page swinging cleanly away with backface-visibility hidden */}
              <div
                key={`mob-${turning.turnId}`}
                onTransitionEnd={handleSheetTransitionEnd}
                className="pointer-events-none absolute inset-0 menu-book-face"
                style={{
                  transformOrigin: turning.direction === 'forward' ? 'left center' : 'right center',
                  transform: `rotateY(${
                    turnArmed ? (turning.direction === 'forward' ? -110 : 110) : 0
                  }deg)`,
                  opacity: turnArmed ? 0.15 : 1,
                  transition: `transform ${turnDurationMs}ms cubic-bezier(0.28, 0.72, 0.24, 1), opacity ${turnDurationMs}ms ease-out`,
                }}
              >
                <MobileSinglePage
                  dayIndex={turning.fromIndex}
                  dateIso={weekDates[turning.fromIndex]}
                  isToday={turning.fromIndex === todayIndex}
                  mealSummaries={mealSummaries}
                  syncState={syncState}
                  demoMode={demoMode}
                  onRateMeal={onRateMeal}
                />
              </div>
            </div>
          ) : (
            <div
              key={reducedMotion ? `fade-${bookState.activeIndex}` : `idle-${bookState.activeIndex}`}
              className={`w-full menu-book-shadow ${reducedMotion ? 'book-reduced-fade' : ''}`}
              style={{
                transform: !reducedMotion && dragPreviewDeg !== 0 ? `rotateY(${dragPreviewDeg * 0.65}deg)` : undefined,
              }}
            >
              <MobileSinglePage
                dayIndex={bookState.activeIndex}
                dateIso={weekDates[bookState.activeIndex]}
                isToday={bookState.activeIndex === todayIndex}
                mealSummaries={mealSummaries}
                syncState={syncState}
                demoMode={demoMode}
                onRateMeal={onRateMeal}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bottom centered day tabs with left & right arrow buttons (matches 07-menu-book) */}
      <div className="relative z-20 max-w-[980px] w-full mx-auto mt-2 sm:mt-5 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-4">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          disabled={currentDisplayIndex <= 0}
          aria-label="Previous day"
          className="hidden sm:flex items-center justify-center w-11 h-11 text-[#FBE7C2] disabled:opacity-35 hover:-translate-x-0.5 transition-transform shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: CREAM }}
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div
          className="flex items-center justify-center gap-0.5 sm:gap-5 py-0.5 min-w-0 max-w-full"
          role="tablist"
          aria-label="Choose day of week"
        >
          {WEEKLY_MENU.map((entry, idx) => {
            const isActive = idx === currentDisplayIndex;
            const isToday = idx === todayIndex;
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${entry.day}${isToday ? ' (today)' : ''}`}
                onClick={() => handleTurnTo(idx)}
                className="relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-0.5 sm:px-1 text-[12px] sm:text-[15px] font-bold whitespace-nowrap transition-opacity shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  color: CREAM,
                  opacity: isActive ? 1 : 0.72,
                  outlineColor: CREAM,
                }}
              >
                {entry.shortDay}
                <span
                  aria-hidden="true"
                  className="absolute left-1 right-1 bottom-1.5 h-[3.5px] transition-all duration-200"
                  style={{
                    backgroundColor: CREAM,
                    opacity: isActive ? 1 : isToday ? 0.45 : 0.22,
                    transform: isActive ? 'scaleX(1)' : 'scaleX(0.6)',
                  }}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleStep(1)}
          disabled={currentDisplayIndex >= WEEKLY_MENU.length - 1}
          aria-label="Next day"
          className="hidden sm:flex items-center justify-center w-11 h-11 text-[#FBE7C2] disabled:opacity-35 hover:translate-x-0.5 transition-transform shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: CREAM }}
        >
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Phone prev/next arrows cleanly below the 7 full-width 44px day tabs */}
        <div className="flex sm:hidden items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={currentDisplayIndex <= 0}
            aria-label="Previous day"
            className="flex items-center justify-center w-11 h-11 text-[#FBE7C2] disabled:opacity-35 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: CREAM }}
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={currentDisplayIndex >= WEEKLY_MENU.length - 1}
            aria-label="Next day"
            className="flex items-center justify-center w-11 h-11 text-[#FBE7C2] disabled:opacity-35 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: CREAM }}
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import {
  INITIAL_RATINGS,
  MEAL_ORDER,
  MEALS,
  type MealId,
  type RatingEntry,
} from './data/menu';
import {
  computeMealAverage,
  createRatingEntry,
  formatRatingScore,
  getNextMealId,
  getPrevMealId,
  type RatingDraft,
} from './utils/ratings';
import { WallAtmosphere } from './components/WallAtmosphere';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { FoodComposition } from './components/FoodComposition';
import { RatingDrawer } from './components/RatingDrawer';
import { MenuSlipModal } from './components/MenuSlipModal';
import { FloorsSlipModal } from './components/FloorsSlipModal';

gsap.registerPlugin(ScrollTrigger);

const RATINGS_STORAGE_KEY = 'thali_hostel_ratings_v1';

type ActiveModal = 'none' | 'rate' | 'menu' | 'floors';

function loadInitialRatings(): RatingEntry[] {
  try {
    const raw = window.localStorage.getItem(RATINGS_STORAGE_KEY);
    if (!raw) return INITIAL_RATINGS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as RatingEntry[];
    }
    return INITIAL_RATINGS;
  } catch {
    return INITIAL_RATINGS;
  }
}

function getDesktopTitleClass(mealId: MealId): string {
  switch (mealId) {
    case 'breakfast':
      return 'text-[16.2vw] tracking-[-0.015em]';
    case 'lunch':
      return 'text-[23vw] tracking-[0.01em]';
    case 'dinner':
      return 'text-[21vw] tracking-[0.005em]';
  }
}

export default function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const [preloaderDone, setPreloaderDone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [activeMealId, setActiveMealId] = useState<MealId>('breakfast');
  const [ratings, setRatings] = useState<RatingEntry[]>(loadInitialRatings);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [rateTargetMeal, setRateTargetMeal] = useState<MealId>('breakfast');

  const headlineRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);

  const activeMeal = MEALS[activeMealId];
  const mealStats = useMemo(
    () => computeMealAverage(ratings, activeMealId),
    [ratings, activeMealId],
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(ratings));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [ratings]);

  const selectMeal = useCallback((mealId: MealId) => {
    setActiveMealId(mealId);
  }, []);

  const handleNextMeal = useCallback(() => {
    setActiveMealId((curr) => getNextMealId(curr));
  }, []);

  const handlePrevMeal = useCallback(() => {
    setActiveMealId((curr) => getPrevMealId(curr));
  }, []);

  const openRateFor = useCallback((mealId: MealId) => {
    setRateTargetMeal(mealId);
    setActiveModal('rate');
  }, []);

  const handleSubmitRating = useCallback((draft: RatingDraft) => {
    const entry = createRatingEntry(
      draft,
      new Date().toISOString(),
      `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    );
    setRatings((prev) => [entry, ...prev]);
    setActiveMealId(draft.mealId);
  }, []);

  // Keyboard navigation (ArrowLeft / ArrowRight) when no modal is open
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (activeModal !== 'none') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNextMeal();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevMeal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, handleNextMeal, handlePrevMeal]);

  // Subtle heavy settle on the giant headline behind the food when switching meals
  useEffect(() => {
    if (!preloaderDone || reducedMotion || !headlineRef.current) return;
    const tween = gsap.fromTo(
      headlineRef.current,
      { y: -34, opacity: 0.45, scaleY: 1.05 },
      { y: 0, opacity: 1, scaleY: 1, duration: 0.44, ease: 'power3.out' },
    );
    return () => {
      tween.kill();
    };
  }, [activeMealId, preloaderDone, reducedMotion]);

  // Horizontal touch / pointer swipe on the hero stage
  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (activeModal !== 'none') return;
    if ((event.target as HTMLElement).closest('button, a, input')) return;
    swipeStartX.current = event.clientX;
    swipeStartY.current = event.clientY;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    if (swipeStartX.current === null || swipeStartY.current === null) return;
    const dx = event.clientX - swipeStartX.current;
    const dy = event.clientY - swipeStartY.current;
    swipeStartX.current = null;
    swipeStartY.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) handleNextMeal();
      else handlePrevMeal();
    }
  };

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-hidden wall-transition select-none"
      style={{ backgroundColor: activeMeal.wallColor }}
      data-active-meal={activeMealId}
    >
      {!preloaderDone && (
        <Preloader
          reducedMotion={reducedMotion}
          onComplete={() => setPreloaderDone(true)}
        />
      )}

      <Navbar
        activeMealId={activeMealId}
        onSelectMeal={selectMeal}
        onOpenMenu={() => setActiveModal('menu')}
        onOpenFloors={() => setActiveModal('floors')}
        onOpenRate={() => openRateFor(activeMealId)}
        onResetHome={() => {
          setActiveModal('none');
          selectMeal('breakfast');
        }}
        hideLogo={!preloaderDone}
      />

      {/* Full-screen single-meal hero */}
      <main
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStartX.current = null;
          swipeStartY.current = null;
        }}
        className="relative min-h-[100dvh] w-full flex flex-col justify-between pt-[56px] md:pt-[68px] pb-4 sm:pb-6 md:pb-8 touch-pan-y"
        aria-label={`${activeMeal.label} mess menu`}
      >
        <WallAtmosphere meal={activeMeal} />

        {/* Center stage: Giant display headline BEHIND layered transparent food cut-outs */}
        <section className="relative flex-1 flex flex-col justify-end md:justify-center items-center w-full px-2 sm:px-6 overflow-visible pb-2 md:pb-0">
          {/* Giant display headline behind food */}
          <div
            ref={headlineRef}
            className="pointer-events-none absolute inset-x-0 top-[7%] sm:top-[6%] md:top-[12%] z-10 flex flex-col items-center justify-start md:justify-center text-center leading-none"
          >
            <h1 className="sr-only">{activeMeal.label} mess menu</h1>

            {/* Desktop condensed wall headline (~90vw, tall vertical stature) */}
            <span
              aria-hidden="true"
              className={`hidden md:block font-display uppercase leading-[0.8] whitespace-nowrap transition-colors duration-700 origin-top ${getDesktopTitleClass(activeMealId)}`}
              style={{ color: activeMeal.headlineColor, transform: 'scaleY(1.22)' }}
            >
              {activeMeal.desktopTitle}
            </span>

            {/* Phone stacked tall headline behind the food */}
            <span
              aria-hidden="true"
              className="flex md:hidden flex-col items-center font-display uppercase leading-[0.82] tracking-[-0.01em] transition-colors duration-700"
              style={{ color: activeMeal.headlineColor }}
            >
              {activeMeal.mobileTitleLines.map((line) => (
                <span key={line} className="text-[28vw] leading-[0.83]">
                  {line}
                </span>
              ))}
            </span>
          </div>

          {/* Layered transparent PNG cut-out composition overlapping lower half of the headline */}
          <div className="relative z-20 w-full mt-[14vh] md:mt-[18vh] flex items-end justify-center">
            <FoodComposition
              meal={activeMeal}
              reducedMotion={reducedMotion}
              holdEntrance={!preloaderDone}
            />
          </div>
        </section>

        {/* Bottom hero bar: strictly 3 quiet zones (matches reference screenshots) */}
        <footer
          className="relative z-30 w-full px-4 sm:px-7 md:px-9 pt-2 sm:pt-3"
          style={{ color: activeMeal.uiColor }}
        >
          {/* Desktop 3-zone bar */}
          <div className="hidden md:grid grid-cols-[1.25fr_auto_1fr] items-end gap-6 w-full">
            {/* Bottom left: Big serving time + calm 2-line dish summary */}
            <div className="min-w-0">
              <div className="font-display text-[clamp(2.9rem,4.5vw,4.2rem)] leading-[0.88] tracking-[-0.01em] tabular-nums transition-colors duration-700">
                {activeMeal.servingTimeBig}
              </div>
              <p
                className="mt-1.5 text-[14.5px] leading-[1.32] font-medium max-w-[38ch] transition-colors duration-700"
                style={{ color: activeMeal.uiMutedColor }}
              >
                <strong className="font-bold" style={{ color: activeMeal.uiColor }}>
                  {activeMeal.label} · {activeMeal.servingWindow}.
                </strong>{' '}
                {activeMeal.tagline}
              </p>
            </div>

            {/* Bottom center: Underlined text switcher with arrows */}
            <div className="flex items-center justify-center gap-4 pb-1" role="tablist" aria-label="Switch meal">
              <button
                type="button"
                onClick={handlePrevMeal}
                aria-label="Previous meal"
                className="p-2 transition-transform hover:-translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ color: activeMeal.uiColor, outlineColor: activeMeal.uiColor }}
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-5">
                {MEAL_ORDER.map((mealId) => {
                  const isActive = mealId === activeMealId;
                  return (
                    <button
                      key={mealId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectMeal(mealId)}
                      className="group relative py-1.5 text-[15px] font-bold tracking-[0.01em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 transition-opacity"
                      style={{
                        color: activeMeal.uiColor,
                        opacity: isActive ? 1 : 0.72,
                        outlineColor: activeMeal.uiColor,
                      }}
                    >
                      {MEALS[mealId].label}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-0.5 h-[3.5px] transition-all duration-300"
                        style={{
                          backgroundColor: activeMeal.uiColor,
                          opacity: isActive ? 1 : 0.3,
                          transform: isActive ? 'scaleX(1)' : 'scaleX(0.65)',
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNextMeal}
                aria-label="Next meal"
                className="p-2 transition-transform hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ color: activeMeal.uiColor, outlineColor: activeMeal.uiColor }}
              >
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Bottom right: Price-free floor average + cream CTA button with dark bottom edge */}
            <div className="flex items-center justify-end gap-5">
              <button
                type="button"
                onClick={() => setActiveModal('floors')}
                className="flex items-baseline gap-1.5 tabular-nums hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{ outlineColor: activeMeal.uiColor }}
                aria-label={`Floor average ${formatRatingScore(mealStats.average)} out of 5 across ${mealStats.count} votes. Open floor breakdown.`}
              >
                <Star
                  className="w-6 h-6 self-center -translate-y-[1px]"
                  style={{ fill: activeMeal.uiColor, color: activeMeal.uiColor }}
                  aria-hidden="true"
                />
                <span className="font-display text-[clamp(2.4rem,3.6vw,3.3rem)] leading-[0.88]">
                  {formatRatingScore(mealStats.average)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openRateFor(activeMealId)}
                className="thali-cta-btn px-7 py-3.5 rounded-[8px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ outlineColor: activeMeal.uiColor }}
              >
                Rate this meal
              </button>
            </div>
          </div>

          {/* Phone layout (360x640 optimized): thumb-friendly stacked bottom controls */}
          <div className="flex md:hidden flex-col gap-3 w-full">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1 pr-2">
                <div className="font-display text-[2.3rem] leading-[0.88] tabular-nums">
                  {activeMeal.servingTimeBig}
                </div>
                <p
                  className="mt-1 text-[12px] leading-[1.28] font-medium"
                  style={{ color: activeMeal.uiMutedColor }}
                >
                  {activeMeal.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveModal('floors')}
                className="flex items-center gap-1 shrink-0 tabular-nums"
                aria-label={`Floor average ${formatRatingScore(mealStats.average)} out of 5`}
              >
                <Star
                  className="w-5 h-5"
                  style={{ fill: activeMeal.uiColor, color: activeMeal.uiColor }}
                  aria-hidden="true"
                />
                <span className="font-display text-[2.1rem] leading-none">
                  {formatRatingScore(mealStats.average)}
                </span>
              </button>
            </div>

            {/* Underlined meal switcher near thumb */}
            <div className="flex items-center justify-between gap-1" role="tablist" aria-label="Switch meal">
              <button
                type="button"
                onClick={handlePrevMeal}
                aria-label="Previous meal"
                className="flex items-center justify-center w-10 h-10 shrink-0"
                style={{ color: activeMeal.uiColor }}
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="flex items-center justify-center gap-4">
                {MEAL_ORDER.map((mealId) => {
                  const isActive = mealId === activeMealId;
                  return (
                    <button
                      key={mealId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectMeal(mealId)}
                      className="relative py-1.5 text-[14px] font-bold whitespace-nowrap"
                      style={{ color: activeMeal.uiColor, opacity: isActive ? 1 : 0.72 }}
                    >
                      {MEALS[mealId].label}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 bottom-0 h-[3px]"
                        style={{
                          backgroundColor: activeMeal.uiColor,
                          opacity: isActive ? 1 : 0.28,
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNextMeal}
                aria-label="Next meal"
                className="flex items-center justify-center w-10 h-10 shrink-0"
                style={{ color: activeMeal.uiColor }}
              >
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Full-width cream button at the bottom */}
            <button
              type="button"
              onClick={() => openRateFor(activeMealId)}
              className="thali-cta-btn w-full py-3 px-6 rounded-[8px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap"
            >
              Rate this meal
            </button>
          </div>
        </footer>
      </main>

      <RatingDrawer
        open={activeModal === 'rate'}
        initialMealId={rateTargetMeal}
        onClose={() => setActiveModal('none')}
        onSubmit={handleSubmitRating}
      />

      <MenuSlipModal
        open={activeModal === 'menu'}
        activeMealId={activeMealId}
        onClose={() => setActiveModal('none')}
        onSelectMeal={selectMeal}
      />

      <FloorsSlipModal
        open={activeModal === 'floors'}
        activeMealId={activeMealId}
        ratings={ratings}
        onClose={() => setActiveModal('none')}
        onOpenRate={openRateFor}
      />
    </div>
  );
}

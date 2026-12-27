import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { MEAL_ORDER, type MealId } from '../data/menu';
import {
  RANGE_TAB_THEMES,
  getMealTabThumbnail,
  getUniqueDishesForMeal,
  paginateDishesForMobile,
  type UniqueMealDish,
} from '../utils/dishRange';

interface DishRangeSectionProps {
  onRateMeal: (mealId: MealId) => void;
  onActiveMealWallChange?: (mealId: MealId) => void;
  reducedMotion: boolean;
}

/**
 * Full-screen paged Dish Range section across ALL screen sizes.
 * Shows exactly 6 equal-sized dish cards per page (3×2 at >=640px, 2×3 below 640px),
 * horizontally swipeable/scrollable with CSS scroll-snap, edge peek, dots, "1 / N" counter,
 * 44px previous/next buttons, and ArrowLeft/ArrowRight keyboard support.
 * Vertical page scrolling is never intercepted or blocked.
 */
export function DishRangeSection({
  onRateMeal,
  onActiveMealWallChange,
  reducedMotion,
}: DishRangeSectionProps) {
  const [activeTab, setActiveTab] = useState<MealId>('lunch');
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [isInView, setIsInView] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);
  const programmaticScrollRef = useRef<{
    targetIndex: number;
    targetLeft: number;
    timer: number | null;
  } | null>(null);

  const theme = RANGE_TAB_THEMES[activeTab];
  const dishes = useMemo(() => getUniqueDishesForMeal(activeTab), [activeTab]);
  const pages = useMemo(() => paginateDishesForMobile(dishes), [dishes]);
  const pageCount = pages.length;

  const clearProgrammaticScroll = useCallback(() => {
    const active = programmaticScrollRef.current;
    if (active?.timer !== null && active?.timer !== undefined) {
      window.clearTimeout(active.timer);
    }
    programmaticScrollRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      clearProgrammaticScroll();
    };
  }, [clearProgrammaticScroll]);

  // Clear programmatic lock immediately when browser finishes smooth scrolling
  useEffect(() => {
    const pager = pagerRef.current;
    if (!pager) return;
    const onScrollEnd = () => {
      clearProgrammaticScroll();
    };
    pager.addEventListener('scrollend', onScrollEnd);
    return () => {
      pager.removeEventListener('scrollend', onScrollEnd);
    };
  }, [clearProgrammaticScroll]);

  // Track whether Dish Range occupies the viewport so keyboard arrows work seamlessly without changing App.tsx
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(Boolean(entry && entry.intersectionRatio >= 0.45));
      },
      { threshold: [0, 0.45, 0.75] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const resetPager = useCallback(() => {
    clearProgrammaticScroll();
    setPageIndex(0);
    if (pagerRef.current) {
      pagerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [clearProgrammaticScroll]);

  const handleSelectTab = (mealId: MealId) => {
    if (mealId === activeTab) return;
    setActiveTab(mealId);
    resetPager();
    onActiveMealWallChange?.(mealId);
  };

  const scrollToPage = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(pageCount - 1, targetIndex));
      setPageIndex(clamped);
      const pager = pagerRef.current;
      if (!pager) return;
      const slide = pager.children.item(clamped) as HTMLElement | null;
      if (!slide) return;
      const padLeft = parseFloat(getComputedStyle(pager).paddingLeft) || 0;
      const maxScroll = Math.max(0, pager.scrollWidth - pager.clientWidth);
      const targetLeft = Math.min(maxScroll, Math.max(0, slide.offsetLeft - padLeft));
      clearProgrammaticScroll();
      if (!reducedMotion && Math.abs(pager.scrollLeft - targetLeft) > 4) {
        const timer = window.setTimeout(() => {
          programmaticScrollRef.current = null;
        }, 950);
        programmaticScrollRef.current = {
          targetIndex: clamped,
          targetLeft,
          timer,
        };
      }
      pager.scrollTo({
        left: targetLeft,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [clearProgrammaticScroll, pageCount, reducedMotion],
  );

  // Keyboard ArrowLeft / ArrowRight support when section is on screen or focused
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const focusedInside = Boolean(
        sectionRef.current && target && sectionRef.current.contains(target),
      );
      if (!isInView && !focusedInside) return;
      // Let tablist arrow navigation stay natural if focus is explicitly on a meal tab
      if (target && target.closest('[role="tablist"]')) return;

      event.preventDefault();
      if (event.key === 'ArrowRight') {
        scrollToPage(pageIndex + 1);
      } else {
        scrollToPage(pageIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isInView, pageIndex, scrollToPage]);

  const handlePagerScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const pager = pagerRef.current;
      if (!pager || pageCount <= 1) return;
      const locked = programmaticScrollRef.current;
      if (locked) {
        if (Math.abs(pager.scrollLeft - locked.targetLeft) <= 8) {
          clearProgrammaticScroll();
          setPageIndex(locked.targetIndex);
        }
        return;
      }
      const padLeft = parseFloat(getComputedStyle(pager).paddingLeft) || 0;
      const maxScroll = Math.max(0, pager.scrollWidth - pager.clientWidth);
      if (maxScroll > 0 && pager.scrollLeft >= maxScroll - 6) {
        setPageIndex(pageCount - 1);
        return;
      }
      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i < pageCount; i++) {
        const slide = pager.children.item(i) as HTMLElement | null;
        if (!slide) continue;
        const dist = Math.abs(slide.offsetLeft - padLeft - pager.scrollLeft);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }
      setPageIndex(closestIdx);
    });
  };

  return (
    <section
      ref={sectionRef}
      id="dish-range"
      data-testid="dish-range-section"
      data-active-tab={activeTab}
      data-dish-count={dishes.length}
      data-page={pageIndex + 1}
      data-page-count={pageCount}
      aria-labelledby="dish-range-heading"
      className="relative w-full h-[100svh] sm:h-[100dvh] min-h-[100svh] sm:min-h-[100dvh] flex flex-col overflow-hidden wall-transition pt-[calc(58px+env(safe-area-inset-top))] sm:pt-[calc(66px+env(safe-area-inset-top))] md:pt-[calc(74px+env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      style={{ backgroundColor: theme.wallColor, color: theme.captionColor }}
    >
      {/* Subtle wall atmosphere */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-80 transition-opacity duration-700"
          style={{
            background: `radial-gradient(ellipse 72% 62% at 48% 36%, ${theme.wallHighlight} 0%, transparent 72%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background: `radial-gradient(ellipse 98% 92% at 50% 50%, transparent 46%, ${theme.wallDeep} 100%)`,
          }}
        />
        <svg
          className="leaf-sway-a absolute -top-12 -left-16 w-[44vw] max-w-[540px] opacity-[0.14]"
          viewBox="0 0 400 320"
          fill="#260806"
        >
          <path d="M10 10 C80 20, 140 70, 190 120 C120 110, 60 75, 10 10 Z" />
          <path d="M70 0 C150 40, 210 110, 250 185 C175 160, 115 95, 70 0 Z" />
          <path d="M0 95 C75 100, 145 140, 200 190 C130 190, 55 150, 0 95 Z" />
        </svg>
        <svg
          className="leaf-sway-b absolute -bottom-16 -right-12 w-[40vw] max-w-[480px] opacity-[0.13]"
          viewBox="0 0 400 320"
          fill="#260806"
        >
          <path d="M390 310 C310 295, 250 245, 205 190 C280 205, 340 245, 390 310 Z" />
          <path d="M330 320 C240 270, 185 205, 150 130 C225 160, 285 225, 330 320 Z" />
        </svg>
        <div className="wall-grain absolute inset-0 opacity-[0.5]" />
      </div>

      {/* Heading row (visible on all screen sizes, compact so full page fits within 100svh/100dvh) */}
      <div className="relative z-20 shrink-0 flex items-baseline justify-between gap-3 pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-7 md:px-10 mb-0.5 sm:mb-1">
        <h2
          id="dish-range-heading"
          className="font-display text-[1.15rem] sm:text-[1.35rem] leading-none tracking-[0.01em]"
          style={{ color: theme.tabActiveColor }}
        >
          Dish Range
        </h2>
        <span
          className="text-[12px] md:text-[13.5px] font-semibold opacity-90 whitespace-nowrap"
          style={{ color: theme.captionColor }}
        >
          {dishes.length} unique dishes<span className="hidden sm:inline"> this week</span>
        </span>
      </div>

      {/* Meal tab strip: Breakfast / Lunch / Dinner */}
      <div className="relative z-20 shrink-0 flex items-center justify-between gap-4 mb-1.5 sm:mb-2.5 pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-7 md:px-10">
        <div
          role="tablist"
          aria-label="Browse dishes by meal"
          className="flex flex-wrap items-center gap-x-4 sm:gap-x-7 md:gap-x-9 gap-y-0.5"
        >
          {MEAL_ORDER.map((mealId) => {
            const tabTheme = RANGE_TAB_THEMES[mealId];
            const isActive = mealId === activeTab;
            const thumb = getMealTabThumbnail(mealId);
            return (
              <button
                key={mealId}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`range-tab-${mealId}`}
                onClick={() => handleSelectTab(mealId)}
                className="group flex items-center gap-2 sm:gap-2.5 min-h-[44px] text-left transition-transform focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{
                  color: isActive ? theme.tabActiveColor : theme.tabInactiveColor,
                  outlineColor: theme.tabActiveColor,
                }}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="hidden sm:block shrink-0 -my-1 select-none pointer-events-none"
                    style={{ filter: 'drop-shadow(0 5px 7px rgba(24,6,4,0.34))' }}
                  >
                    <img
                      src={thumb.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-[40px] md:w-[46px] h-[30px] md:h-[34px] object-contain"
                      style={{ clipPath: thumb.clipPath }}
                    />
                  </span>
                )}
                <span className="font-display text-[clamp(1.5rem,3.6vw,2.65rem)] leading-[0.88] tracking-[-0.01em] transition-colors duration-300 group-hover:opacity-95 whitespace-nowrap">
                  {tabTheme.label}
                </span>
              </button>
            );
          })}
        </div>

        <p
          className="hidden md:block text-[13px] font-semibold opacity-85 whitespace-nowrap"
          style={{ color: theme.captionColor }}
        >
          Swipe, scroll sideways, or use arrow keys
        </p>
      </div>

      {/* Unified CSS scroll-snap horizontal pager across ALL screen sizes */}
      <div className="relative z-20 flex-1 min-h-0 flex flex-col">
        <div
          ref={pagerRef}
          data-testid="range-pager"
          onScroll={handlePagerScroll}
          onWheel={clearProgrammaticScroll}
          onPointerDown={clearProgrammaticScroll}
          onTouchStart={clearProgrammaticScroll}
          className="flex-1 min-h-0 flex overflow-x-auto snap-x snap-mandatory sm:snap-proximity gap-2.5 sm:gap-4 pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:pl-7 md:pl-10 sm:pr-10 md:pr-14 scroll-pl-[max(0.875rem,env(safe-area-inset-left))] sm:scroll-pl-7 md:scroll-pl-10 no-scrollbar overscroll-x-contain"
          style={{ touchAction: 'pan-x pan-y' }}
          role="region"
          aria-label={`${theme.label} dishes, page ${pageIndex + 1} of ${pageCount}`}
        >
          {pages.map((pageDishes, pageIdx) => (
            <div
              key={`${activeTab}-page-${pageIdx}`}
              data-testid={`range-page-${pageIdx + 1}`}
              className={`shrink-0 snap-start h-full grid grid-cols-2 grid-rows-3 sm:grid-cols-3 sm:grid-rows-2 gap-2 sm:gap-3.5 md:gap-4 ${
                pageCount > 1 ? 'w-[88%] sm:w-[92%] lg:w-[94%] xl:w-[95%]' : 'w-full'
              }`}
            >
              {pageDishes.map((dish) => (
                <DishPagerCard
                  key={dish.key}
                  dish={dish}
                  onRate={() => onRateMeal(activeTab)}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Bottom page controls: 44px Prev / clickable dots + "1 / N" counter / 44px Next */}
        <div
          className="mt-1.5 sm:mt-2 shrink-0 flex items-center justify-between gap-2 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:px-7 md:px-10"
          style={{ color: theme.tabActiveColor }}
        >
          <button
            type="button"
            data-testid="range-prev"
            onClick={() => scrollToPage(pageIndex - 1)}
            disabled={pageIndex <= 0}
            aria-label="Previous dish page"
            className="flex items-center justify-center w-11 h-11 rounded-full border border-current/25 hover:bg-current/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0"
            style={{ outlineColor: theme.tabActiveColor }}
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <div
              className="flex items-center gap-0 sm:gap-1"
              role="group"
              aria-label="Dish range pages"
            >
              {pages.map((_, idx) => {
                const isActive = idx === pageIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`range-dot-${idx + 1}`}
                    onClick={() => scrollToPage(idx)}
                    aria-label={`Go to page ${idx + 1}`}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex items-center justify-center min-w-[26px] sm:min-w-[34px] h-11 focus-visible:outline-2 focus-visible:outline-offset-[-4px] rounded-full"
                    style={{ outlineColor: theme.tabActiveColor }}
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-2 sm:h-2.5 rounded-full transition-all duration-200 ${
                        isActive ? 'w-5 sm:w-7 opacity-100' : 'w-2 sm:w-2.5 opacity-40 hover:opacity-75'
                      }`}
                      style={{ backgroundColor: theme.tabActiveColor }}
                    />
                  </button>
                );
              })}
            </div>
            <span
              data-testid="range-page-counter"
              aria-live="polite"
              className="text-[12px] md:text-[13.5px] font-bold tabular-nums whitespace-nowrap"
            >
              {pageIndex + 1} / {pageCount}
            </span>
          </div>

          <button
            type="button"
            data-testid="range-next"
            onClick={() => scrollToPage(pageIndex + 1)}
            disabled={pageIndex >= pageCount - 1}
            aria-label="Next dish page"
            className="flex items-center justify-center w-11 h-11 rounded-full border border-current/25 hover:bg-current/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0"
            style={{ outlineColor: theme.tabActiveColor }}
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

/**
 * Equal-sized card used across all screen sizes.
 * Image fills as much room as possible above the dish name, served days, and arrow badge.
 */
function DishPagerCard({
  dish,
  onRate,
}: {
  dish: UniqueMealDish;
  onRate: () => void;
}) {
  const { palette, photo } = dish;
  const isVegThali = Boolean(photo && photo.src.includes('indian-veg-thali'));

  return (
    <button
      type="button"
      onClick={onRate}
      data-testid={`range-card-${dish.key.replace(/[^a-z0-9]+/g, '-')}`}
      data-card-type={photo ? 'photo' : 'typographic'}
      data-photo-src={photo?.src ?? undefined}
      aria-label={`Rate ${dish.name} (${dish.daysLabel})`}
      className="group relative w-full h-full min-h-0 min-w-0 flex flex-col justify-between text-left rounded-[16px] sm:rounded-[20px] p-2 sm:p-3.5 md:p-4 overflow-hidden transition-transform hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        backgroundColor: palette.bg,
        color: palette.titleColor,
        outlineColor: palette.titleColor,
        boxShadow: '0 8px 20px rgba(20, 6, 4, 0.18)',
      }}
    >
      {/* Large centered image zone taking maximum available space above the text */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center pt-0.5 pb-1 sm:pb-2 overflow-visible">
        {photo ? (
          isVegThali ? (
            <div className="relative h-full max-h-full max-w-full aspect-[4/3] flex items-center justify-center">
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                className="block w-full h-full object-contain select-none pointer-events-none transition-transform duration-300 group-hover:scale-[1.03]"
                style={{ filter: 'drop-shadow(0 10px 14px rgba(24,8,4,0.26))' }}
              />
              <span
                data-testid="veg-thali-ai-pill"
                className="absolute z-10 inline-flex items-center justify-center rounded-full bg-[#FBE7C2] text-[#4A0F12] border border-[#4A0F12]/25 font-sans font-bold tracking-[0.02em] leading-none whitespace-nowrap shadow-[0_2px_6px_rgba(20,6,4,0.24)] select-none text-[12px] md:text-[13px] px-1.5 py-0.5 right-0 bottom-0"
              >
                AI image
              </span>
            </div>
          ) : photo.clipPath ? (
            <div
              className={`w-full h-full max-w-full max-h-full flex items-center justify-center pointer-events-none select-none transition-transform duration-300 ${getUnifiedImageScale(photo)}`}
              style={{ filter: 'drop-shadow(0 8px 12px rgba(24,8,4,0.22))' }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                className="block w-full h-full max-w-full max-h-full object-contain select-none pointer-events-none"
                style={{ clipPath: photo.clipPath }}
              />
            </div>
          ) : (
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              className={`block w-full h-full max-w-full max-h-full object-contain select-none pointer-events-none transition-transform duration-300 ${getUnifiedImageScale(photo)}`}
              style={{ filter: 'drop-shadow(0 10px 14px rgba(24,8,4,0.24))' }}
            />
          )
        ) : (
          <div className="flex-1" aria-hidden="true" />
        )}
      </div>

      {/* Bottom text row: dish name + served days + arrow badge */}
      <div className="relative z-10 shrink-0 w-full flex items-end justify-between gap-1.5 sm:gap-2.5 min-w-0">
        <div className="min-w-0 flex-1">
          <span className="block font-display text-[0.94rem] sm:text-[1.18rem] md:text-[1.36rem] lg:text-[1.52rem] leading-[1.03] tracking-[-0.01em] break-words">
            {dish.name}
          </span>
          <span
            className="mt-0.5 block text-[12px] md:text-[14px] font-semibold leading-snug break-words"
            style={{ color: palette.mutedColor }}
          >
            {dish.daysLabel}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="w-5 h-5 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
          style={{
            backgroundColor: palette.badgeBg,
            color: palette.badgeText,
          }}
        >
          <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4" />
        </span>
      </div>
    </button>
  );
}

/**
 * Normalizes visual footprint across bowls, plates, and glasses.
 * Tightly-cropped new WebP files stay at native scale (1.0) so bowls are never clipped.
 * Only the 11 original cut-outs with extra transparent margins receive gentle scale compensation.
 */
function getUnifiedImageScale(photo: {
  kind: 'plate' | 'bowl' | 'glass';
  padded?: boolean;
}): string {
  if (!photo.padded) {
    return 'group-hover:scale-[1.03]';
  }
  if (photo.kind === 'bowl') {
    return 'scale-[1.88] group-hover:scale-[1.92]';
  }
  if (photo.kind === 'glass') {
    return 'scale-[1.52] translate-y-[4%] group-hover:scale-[1.56]';
  }
  return 'scale-[1.16] group-hover:scale-[1.19]';
}

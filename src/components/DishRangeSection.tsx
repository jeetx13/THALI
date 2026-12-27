import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { MEAL_ORDER, type MealId } from '../data/menu';
import {
  RANGE_TAB_THEMES,
  getExtraGridColumnCount,
  getMealTabThumbnail,
  getUniqueDishesForMeal,
  paginateDishesForMobile,
  type RangeTabTheme,
  type UniqueMealDish,
} from '../utils/dishRange';

interface DishRangeSectionProps {
  onRateMeal: (mealId: MealId) => void;
  onActiveMealWallChange?: (mealId: MealId) => void;
  reducedMotion: boolean;
}

/**
 * Full-screen bento range section placed directly after the Menu Book.
 * Three tabs (Breakfast, Lunch, Dinner) list every unique dish from menu.ts strictly once,
 * each with its own wall colour and distinct bento layout matching references 08/09/10.
 * Switching tabs flips every card and shifts the wall colour smoothly.
 */
export function DishRangeSection({
  onRateMeal,
  onActiveMealWallChange,
  reducedMotion,
}: DishRangeSectionProps) {
  const [activeTab, setActiveTab] = useState<MealId>('lunch');
  const [flipGeneration, setFlipGeneration] = useState<number>(0);
  const [mobilePageIndex, setMobilePageIndex] = useState<number>(0);

  const mobilePagerRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);

  const theme = RANGE_TAB_THEMES[activeTab];
  const dishes = useMemo(() => getUniqueDishesForMeal(activeTab), [activeTab]);
  const primaryDishes = dishes.slice(0, 6);
  const extraDishes = dishes.slice(6);
  const mobilePages = useMemo(() => paginateDishesForMobile(dishes), [dishes]);
  const mobilePageCount = mobilePages.length;

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const resetMobilePager = useCallback(() => {
    setMobilePageIndex(0);
    if (mobilePagerRef.current) {
      mobilePagerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectTab = (mealId: MealId) => {
    if (mealId === activeTab) return;
    setActiveTab(mealId);
    setFlipGeneration((g) => g + 1);
    resetMobilePager();
    onActiveMealWallChange?.(mealId);
  };

  const scrollToMobilePage = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(mobilePageCount - 1, targetIndex));
      setMobilePageIndex(clamped);
      const pager = mobilePagerRef.current;
      if (!pager) return;
      const slide = pager.children.item(clamped) as HTMLElement | null;
      if (!slide) return;
      const padLeft = parseFloat(getComputedStyle(pager).paddingLeft) || 0;
      const targetLeft = Math.max(0, slide.offsetLeft - padLeft);
      pager.scrollTo({
        left: targetLeft,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [mobilePageCount, reducedMotion],
  );

  const handleMobilePagerScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const pager = mobilePagerRef.current;
      if (!pager || mobilePageCount <= 1) return;
      const padLeft = parseFloat(getComputedStyle(pager).paddingLeft) || 0;
      const maxScroll = Math.max(0, pager.scrollWidth - pager.clientWidth);
      if (maxScroll > 0 && pager.scrollLeft >= maxScroll - 6) {
        setMobilePageIndex(mobilePageCount - 1);
        return;
      }
      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i < mobilePageCount; i++) {
        const slide = pager.children.item(i) as HTMLElement | null;
        if (!slide) continue;
        const dist = Math.abs(slide.offsetLeft - padLeft - pager.scrollLeft);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }
      setMobilePageIndex(closestIdx);
    });
  };

  return (
    <section
      id="dish-range"
      data-testid="dish-range-section"
      data-active-tab={activeTab}
      data-bento-variant={theme.bentoVariant}
      data-dish-count={dishes.length}
      data-mobile-page={mobilePageIndex + 1}
      data-mobile-page-count={mobilePageCount}
      aria-labelledby="dish-range-heading"
      className="relative w-full h-[100svh] sm:h-auto min-h-[100svh] sm:min-h-[100dvh] lg:h-[100dvh] flex flex-col overflow-hidden wall-transition pt-[calc(58px+env(safe-area-inset-top))] sm:pt-[calc(68px+env(safe-area-inset-top))] md:pt-[calc(78px+env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:pb-5 sm:px-7 md:px-10"
      style={{ backgroundColor: theme.wallColor, color: theme.captionColor }}
    >
      {/* Subtle wall atmosphere: radial light, soft drifting leaf silhouettes, static grain */}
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

      {/* Top heading (visible on phones, screen-reader only on sm+ so tablet/desktop stay unchanged) */}
      <div className="relative z-20 flex items-baseline justify-between gap-2 pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-0 mb-0.5 sm:mb-0">
        <h2
          id="dish-range-heading"
          className="font-display text-[1.15rem] leading-none tracking-[0.01em] sm:sr-only"
          style={{ color: theme.tabActiveColor }}
        >
          Dish Range
        </h2>
        <span
          className="sm:hidden text-[11px] font-semibold opacity-90 whitespace-nowrap"
          style={{ color: theme.captionColor }}
        >
          {dishes.length} unique dishes
        </span>
      </div>

      {/* Top tab strip: giant condensed Breakfast / Lunch / Dinner tabs with active dish thumbnail */}
      <div className="relative z-20 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4 mb-2 sm:mb-3.5 md:mb-4 pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-0 shrink-0">
        <div
          role="tablist"
          aria-label="Browse dishes by meal"
          className="flex flex-wrap items-center gap-x-4 sm:gap-x-7 md:gap-x-8 gap-y-0.5 sm:gap-y-1"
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
                    style={{ filter: 'drop-shadow(0 6px 8px rgba(24,6,4,0.35))' }}
                  >
                    <img
                      src={thumb.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-[46px] md:w-[58px] h-[36px] md:h-[44px] object-contain"
                      style={{ clipPath: thumb.clipPath }}
                    />
                  </span>
                )}
                <span className="font-display text-[clamp(1.5rem,4.6vw,3.5rem)] leading-[0.9] tracking-[-0.01em] transition-colors duration-300 group-hover:opacity-95 whitespace-nowrap">
                  {tabTheme.label}
                </span>
              </button>
            );
          })}
        </div>

        <p
          className="hidden sm:block text-[12.5px] sm:text-[13.5px] leading-snug font-semibold md:text-right shrink-0"
          style={{ color: theme.captionColor }}
        >
          <span className="block lg:whitespace-nowrap">
            {dishes.length} unique dishes this week.
          </span>
          {extraDishes.length > 0 && (
            <span className="hidden lg:block whitespace-nowrap opacity-90">
              Scroll inside for {extraDishes.length} more.
            </span>
          )}
        </p>
      </div>

      {/* MOBILE ONLY (< 640px): Horizontally swipeable 2×3 pages with CSS scroll-snap, edge peek, dots & 1/N controls */}
      <div className="sm:hidden relative z-20 flex-1 min-h-0 flex flex-col">
        <div
          ref={mobilePagerRef}
          data-testid="range-mobile-pager"
          onScroll={handleMobilePagerScroll}
          className="flex-1 min-h-0 flex overflow-x-auto snap-x snap-mandatory gap-2.5 pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] scroll-pl-[max(0.875rem,env(safe-area-inset-left))] no-scrollbar overscroll-x-contain"
          style={{ touchAction: 'pan-x pan-y' }}
          role="region"
          aria-label={`${theme.label} dishes pages`}
        >
          {mobilePages.map((pageDishes, pageIdx) => (
            <div
              key={`${activeTab}-page-${pageIdx}`}
              data-testid={`range-mobile-page-${pageIdx + 1}`}
              className={`shrink-0 snap-start h-full grid grid-cols-2 grid-rows-3 gap-2 ${
                mobilePageCount > 1 ? 'w-[88%]' : 'w-full'
              }`}
            >
              {pageDishes.map((dish) => (
                <MobileCompactDishCard
                  key={dish.key}
                  dish={dish}
                  onRate={() => onRateMeal(activeTab)}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Bottom mobile pager bar: 44px Prev / dots + "1 / N" counter / 44px Next */}
        <div
          className="mt-2 shrink-0 flex items-center justify-between gap-2 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))]"
          style={{ color: theme.tabActiveColor }}
        >
          <button
            type="button"
            data-testid="range-mobile-prev"
            onClick={() => scrollToMobilePage(mobilePageIndex - 1)}
            disabled={mobilePageIndex <= 0}
            aria-label="Previous dish page"
            className="flex items-center justify-center w-11 h-11 rounded-full disabled:opacity-35 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0"
            style={{ outlineColor: theme.tabActiveColor }}
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {mobilePages.map((_, idx) => {
                const isActive = idx === mobilePageIndex;
                return (
                  <span
                    key={idx}
                    className={`block h-2 rounded-full transition-all duration-200 ${
                      isActive ? 'w-5 opacity-100' : 'w-2 opacity-40'
                    }`}
                    style={{ backgroundColor: theme.tabActiveColor }}
                  />
                );
              })}
            </div>
            <span
              data-testid="range-mobile-counter"
              aria-live="polite"
              className="text-[12.5px] font-bold tabular-nums whitespace-nowrap"
            >
              {mobilePageIndex + 1} / {mobilePageCount}
            </span>
          </div>

          <button
            type="button"
            data-testid="range-mobile-next"
            onClick={() => scrollToMobilePage(mobilePageIndex + 1)}
            disabled={mobilePageIndex >= mobilePageCount - 1}
            aria-label="Next dish page"
            className="flex items-center justify-center w-11 h-11 rounded-full disabled:opacity-35 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0"
            style={{ outlineColor: theme.tabActiveColor }}
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* TABLET & DESKTOP (>= 640px): Existing bento grid completely unchanged */}
      <div
        className="hidden sm:block relative z-20 flex-1 min-h-0 lg:overflow-y-auto range-scroll-area lg:pr-1.5"
        data-testid="range-scroll-container"
      >
        {/* Primary 6-card bento grid (distinct geometry per tab on lg+) */}
        <div
          key={`primary-${activeTab}-${flipGeneration}`}
          className={getPrimaryGridClass(theme.bentoVariant)}
        >
          {primaryDishes.map((dish, idx) => (
            <BentoDishCard
              key={dish.key}
              dish={dish}
              slotIndex={idx}
              mealId={activeTab}
              bentoVariant={theme.bentoVariant}
              reducedMotion={reducedMotion}
              onRate={() => onRateMeal(activeTab)}
            />
          ))}
        </div>

        {/* Remaining unique dishes scroll neatly underneath inside the same section */}
        {extraDishes.length > 0 && (
          <div
            key={`extra-${activeTab}-${flipGeneration}`}
            className="mt-3.5 md:mt-4 pb-2"
          >
            <div className="flex items-center justify-between gap-3 mb-2.5 px-0.5">
              <span
                className="text-[12px] font-bold uppercase tracking-[0.06em]"
                style={{ color: theme.captionColor, opacity: 0.85 }}
              >
                More {theme.label} dishes ({extraDishes.length})
              </span>
              <span
                className="h-[1px] flex-1 opacity-25"
                style={{ backgroundColor: theme.captionColor }}
                aria-hidden="true"
              />
            </div>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                getExtraGridColumnCount(extraDishes.length) === 3
                  ? 'lg:grid-cols-3'
                  : 'lg:grid-cols-4'
              } gap-3.5`}
            >
              {extraDishes.map((dish, idx) => (
                <BentoDishCard
                  key={dish.key}
                  dish={dish}
                  slotIndex={idx + 6}
                  mealId={activeTab}
                  bentoVariant={theme.bentoVariant}
                  isExtra
                  reducedMotion={reducedMotion}
                  onRate={() => onRateMeal(activeTab)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function MobileCompactDishCard({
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
      data-testid={`mobile-range-card-${dish.key.replace(/[^a-z0-9]+/g, '-')}`}
      aria-label={`Rate ${dish.name} (${dish.daysLabel})`}
      className="relative w-full h-full min-h-0 min-w-0 flex flex-col justify-between text-left rounded-[16px] p-2.5 overflow-hidden transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        backgroundColor: palette.bg,
        color: palette.titleColor,
        outlineColor: palette.titleColor,
        boxShadow: '0 6px 14px rgba(20, 6, 4, 0.18)',
      }}
    >
      {/* Top row: dish name wraps cleanly with zero clipping + subtle arrow indicator */}
      <div className="w-full flex items-start justify-between gap-1.5 min-w-0">
        <span className="font-display text-[1rem] leading-[1.06] tracking-[-0.01em] break-words min-w-0 flex-1">
          {dish.name}
        </span>
        <span
          aria-hidden="true"
          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{
            backgroundColor: palette.badgeBg,
            color: palette.badgeText,
          }}
        >
          <ArrowUpRight className="w-3 h-3" />
        </span>
      </div>

      {/* Optional compact dish photo (whole image, object-contain, no cropping of bowls) */}
      {photo && (
        <div className="flex-1 min-h-0 w-full flex items-center justify-center my-1 overflow-visible">
          {isVegThali ? (
            <div className="relative h-full max-h-[68px] aspect-[4/3]">
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                className="block w-full h-full object-contain select-none pointer-events-none"
              />
              <span
                className="absolute z-10 inline-flex items-center justify-center rounded-full bg-[#FBE7C2] text-[#4A0F12] border border-[#4A0F12]/25 font-sans font-bold leading-none whitespace-nowrap"
                style={{
                  left: '89.5%',
                  top: '80%',
                  transform: 'translateX(-50%)',
                  fontSize: '6px',
                  padding: '1.5px 4px',
                }}
              >
                AI image
              </span>
            </div>
          ) : (
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              className={`block max-h-[66px] w-full h-full object-contain select-none pointer-events-none ${
                photo.padded
                  ? photo.kind === 'bowl'
                    ? 'scale-[1.7]'
                    : photo.kind === 'glass'
                      ? 'scale-[1.5]'
                      : 'scale-[1.15]'
                  : ''
              }`}
              style={photo.clipPath ? { clipPath: photo.clipPath } : undefined}
            />
          )}
        </div>
      )}

      {/* Short day list only (no large code number, no "days a week" line) */}
      <span
        className="block w-full text-[11px] font-bold leading-snug break-words"
        style={{ color: palette.mutedColor }}
      >
        {dish.daysLabel}
      </span>
    </button>
  );
}

function getPrimaryGridClass(variant: RangeTabTheme['bentoVariant']): string {
  switch (variant) {
    case 'breakfast-left-tall':
      // Matches 08-range-burgers: tall left + wide top-mid + top-right + 3 bottom
      return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-3.5 lg:h-[calc(100dvh-166px)] lg:min-h-[540px] lg:max-h-[650px]';
    case 'lunch-framed-center':
      // Matches 09-range-fries: tall left + 2x2 center + tall right
      return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-3.5 lg:h-[calc(100dvh-166px)] lg:min-h-[540px] lg:max-h-[650px]';
    case 'dinner-split-top':
      // Matches 10-range-combos: 2 wide top + 4 compact bottom
      return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[1.06fr_0.94fr] gap-3.5 lg:h-[calc(100dvh-166px)] lg:min-h-[540px] lg:max-h-[650px]';
  }
}

function getCardSpanClass(
  variant: RangeTabTheme['bentoVariant'],
  slotIndex: number,
  isExtra: boolean,
): { spanClass: string; layout: 'tall' | 'wide' | 'compact' } {
  if (isExtra) {
    return { spanClass: 'min-h-[168px]', layout: 'compact' };
  }

  if (variant === 'breakfast-left-tall') {
    if (slotIndex === 0) return { spanClass: 'sm:col-span-2 lg:col-span-1 lg:row-span-2 min-h-[300px] lg:min-h-0', layout: 'tall' };
    if (slotIndex === 1) return { spanClass: 'sm:col-span-2 lg:col-span-2 lg:row-span-1 min-h-[210px] lg:min-h-0', layout: 'wide' };
    return { spanClass: 'min-h-[195px] lg:min-h-0', layout: 'compact' };
  }

  if (variant === 'lunch-framed-center') {
    if (slotIndex === 0) return { spanClass: 'lg:col-span-1 lg:row-span-2 lg:col-start-1 lg:row-start-1 min-h-[300px] lg:min-h-0', layout: 'tall' };
    if (slotIndex === 1) return { spanClass: 'lg:col-span-1 lg:row-span-1 lg:col-start-2 lg:row-start-1 min-h-[195px] lg:min-h-0', layout: 'compact' };
    if (slotIndex === 2) return { spanClass: 'lg:col-span-1 lg:row-span-1 lg:col-start-3 lg:row-start-1 min-h-[195px] lg:min-h-0', layout: 'compact' };
    if (slotIndex === 3) return { spanClass: 'lg:col-span-1 lg:row-span-2 lg:col-start-4 lg:row-start-1 min-h-[300px] lg:min-h-0', layout: 'tall' };
    if (slotIndex === 4) return { spanClass: 'lg:col-span-1 lg:row-span-1 lg:col-start-2 lg:row-start-2 min-h-[195px] lg:min-h-0', layout: 'compact' };
    return { spanClass: 'lg:col-span-1 lg:row-span-1 lg:col-start-3 lg:row-start-2 min-h-[195px] lg:min-h-0', layout: 'compact' };
  }

  // dinner-split-top
  if (slotIndex === 0) return { spanClass: 'sm:col-span-2 lg:col-span-2 lg:row-span-1 min-h-[220px] lg:min-h-0', layout: 'wide' };
  if (slotIndex === 1) return { spanClass: 'sm:col-span-2 lg:col-span-2 lg:row-span-1 min-h-[220px] lg:min-h-0', layout: 'wide' };
  return { spanClass: 'min-h-[195px] lg:min-h-0', layout: 'compact' };
}

interface BentoDishCardProps {
  dish: UniqueMealDish;
  slotIndex: number;
  mealId: MealId;
  bentoVariant: RangeTabTheme['bentoVariant'];
  isExtra?: boolean;
  reducedMotion: boolean;
  onRate: () => void;
}

function BentoDishCard({
  dish,
  slotIndex,
  mealId,
  bentoVariant,
  isExtra = false,
  reducedMotion,
  onRate,
}: BentoDishCardProps) {
  const { spanClass, layout } = getCardSpanClass(bentoVariant, slotIndex, isExtra);
  const { palette, photo } = dish;
  const animDelayMs = reducedMotion ? 0 : Math.min(slotIndex, 9) * 34;

  // Typographic card when no standalone PNG exists in /public/food/
  if (!photo) {
    return (
      <article
        data-testid={`range-card-${dish.key.replace(/[^a-z0-9]+/g, '-')}`}
        data-card-type="typographic"
        className={`range-card-flip relative flex flex-col justify-between overflow-hidden rounded-[20px] p-4 sm:p-5 ${spanClass}`}
        style={{
          backgroundColor: palette.bg,
          color: palette.titleColor,
          animationDelay: `${animDelayMs}ms`,
          boxShadow: '0 10px 24px rgba(20, 6, 4, 0.18)',
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className="text-[11px] font-bold uppercase tracking-[0.06em]"
            style={{ color: palette.mutedColor }}
          >
            {dish.daysLabel}
          </span>
          <span
            aria-hidden="true"
            className="font-display text-[2.2rem] leading-none opacity-30 tabular-nums select-none"
          >
            {dish.code}
          </span>
        </div>

        <h3
          className={`font-display leading-[0.9] tracking-[-0.015em] my-2 ${
            layout === 'tall'
              ? 'text-[clamp(2.4rem,3.6vw,3.4rem)]'
              : layout === 'wide'
                ? 'text-[clamp(2.1rem,3.1vw,2.9rem)]'
                : 'text-[clamp(1.65rem,2.3vw,2.15rem)]'
          }`}
        >
          {dish.name}
        </h3>

        <div className="flex items-end justify-between gap-2 pt-1">
          <span className="text-[12px] font-semibold" style={{ color: palette.mutedColor }}>
            {dish.days.length} {dish.days.length === 1 ? 'day' : 'days'} a week
          </span>
          <button
            type="button"
            onClick={onRate}
            aria-label={`Rate ${mealId} featuring ${dish.name}`}
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: palette.badgeBg,
              color: palette.badgeText,
              outlineColor: palette.titleColor,
            }}
          >
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  }

  // Wide horizontal photo card (Breakfast card 1 & Dinner top cards)
  if (layout === 'wide') {
    return (
      <article
        data-testid={`range-card-${dish.key.replace(/[^a-z0-9]+/g, '-')}`}
        data-card-type="photo"
        data-photo-src={photo.src}
        className={`range-card-flip relative grid grid-cols-[0.95fr_1.15fr] items-stretch overflow-hidden rounded-[20px] p-5 sm:p-6 ${spanClass}`}
        style={{
          backgroundColor: palette.bg,
          color: palette.titleColor,
          animationDelay: `${animDelayMs}ms`,
          boxShadow: '0 12px 28px rgba(20, 6, 4, 0.2)',
        }}
      >
        <div className="relative z-10 flex flex-col justify-between pr-2 min-w-0">
          <div>
            <h3 className="font-display text-[clamp(1.9rem,2.9vw,2.65rem)] leading-[0.9] tracking-[-0.01em]">
              {dish.name}
            </h3>
            <p
              className="mt-2.5 text-[13px] font-semibold leading-snug"
              style={{ color: palette.mutedColor }}
            >
              Served {dish.daysLabel}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <span
              className="text-[12px] font-bold tabular-nums uppercase tracking-[0.04em]"
              style={{ color: palette.mutedColor }}
            >
              {dish.days.length}× / week
            </span>
          </div>
        </div>

        <div className="relative flex items-center justify-center overflow-visible">
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ filter: 'drop-shadow(0 16px 18px rgba(24,8,4,0.3))' }}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              className={`block w-full h-full max-h-[260px] object-contain select-none pointer-events-none ${getPhotoScaleClass(photo, 'wide')}`}
              style={photo.clipPath ? { clipPath: photo.clipPath } : undefined}
            />
          </div>
          <button
            type="button"
            onClick={onRate}
            aria-label={`Rate ${mealId} featuring ${dish.name}`}
            className="absolute right-0 bottom-0 w-11 h-11 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: palette.badgeBg,
              color: palette.badgeText,
              outlineColor: palette.titleColor,
            }}
          >
            <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  }

  // Tall hero photo card (Breakfast left / Lunch left & right)
  if (layout === 'tall') {
    return (
      <article
        data-testid={`range-card-${dish.key.replace(/[^a-z0-9]+/g, '-')}`}
        data-card-type="photo"
        data-photo-src={photo.src}
        className={`range-card-flip relative flex flex-col justify-between overflow-hidden rounded-[20px] p-5 ${spanClass}`}
        style={{
          backgroundColor: palette.bg,
          color: palette.titleColor,
          animationDelay: `${animDelayMs}ms`,
          boxShadow: '0 14px 30px rgba(20, 6, 4, 0.22)',
        }}
      >
        <div
          className="relative flex-1 min-h-0 flex items-center justify-center py-2 overflow-visible"
          style={{ filter: 'drop-shadow(0 18px 20px rgba(24,8,4,0.34))' }}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            className={`block w-full h-full max-h-[360px] object-contain select-none pointer-events-none ${getPhotoScaleClass(photo, 'tall')}`}
            style={photo.clipPath ? { clipPath: photo.clipPath } : undefined}
          />
        </div>

        <div className="relative z-10 flex items-end justify-between gap-3 pt-2">
          <div className="min-w-0">
            <h3 className="font-display text-[clamp(2rem,2.7vw,2.6rem)] leading-[0.88] tracking-[-0.01em]">
              {dish.name}
            </h3>
            <p
              className="mt-1.5 text-[13px] font-semibold leading-snug"
              style={{ color: palette.mutedColor }}
            >
              Served {dish.daysLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onRate}
            aria-label={`Rate ${mealId} featuring ${dish.name}`}
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: palette.badgeBg,
              color: palette.badgeText,
              outlineColor: palette.titleColor,
            }}
          >
            <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  }

  // Compact photo card
  const isVegThali = photo.src.includes('indian-veg-thali');
  return (
    <article
      data-testid={`range-card-${dish.key.replace(/[^a-z0-9]+/g, '-')}`}
      data-card-type="photo"
      data-photo-src={photo.src}
      className={`range-card-flip relative flex flex-col justify-between overflow-hidden rounded-[20px] p-4 ${spanClass}`}
      style={{
        backgroundColor: palette.bg,
        color: palette.titleColor,
        animationDelay: `${animDelayMs}ms`,
        boxShadow: '0 10px 22px rgba(20, 6, 4, 0.18)',
      }}
    >
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-visible"
        style={
          isVegThali
            ? undefined
            : { filter: 'drop-shadow(0 12px 14px rgba(24,8,4,0.28))' }
        }
      >
        {isVegThali ? (
          <div
            className={`relative h-full max-h-[175px] max-w-full aspect-[4/3] ${getPhotoScaleClass(photo, 'compact')}`}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              className="block w-full h-full object-contain select-none pointer-events-none"
              style={{ filter: 'drop-shadow(0 12px 14px rgba(24,8,4,0.28))' }}
            />
            <span
              data-testid="veg-thali-ai-pill"
              className="absolute z-10 inline-flex items-center justify-center rounded-full bg-[#FBE7C2] text-[#4A0F12] border border-[#4A0F12]/25 font-sans font-bold tracking-[0.02em] leading-none whitespace-nowrap shadow-[0_2px_6px_rgba(20,6,4,0.24)] select-none"
              style={{
                left: '89.5%',
                top: '82.1%',
                transform: 'translateX(-50%)',
                fontSize: '7.5px',
                padding: '2.5px 5.5px',
                minWidth: '8.5%',
                minHeight: '7.5%',
              }}
            >
              AI image
            </span>
          </div>
        ) : (
          <img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            className={`block w-full h-full max-h-[175px] object-contain select-none pointer-events-none ${getPhotoScaleClass(photo, 'compact')}`}
            style={photo.clipPath ? { clipPath: photo.clipPath } : undefined}
          />
        )}
      </div>

      <div className="relative z-10 flex items-end justify-between gap-2 pt-1.5">
        <div className="min-w-0">
          <h3 className="font-display text-[clamp(1.3rem,1.75vw,1.6rem)] leading-[0.94] truncate">
            {dish.name}
          </h3>
          <p
            className="mt-0.5 text-[11.5px] font-semibold truncate"
            style={{ color: palette.mutedColor }}
          >
            {dish.daysLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={onRate}
          aria-label={`Rate ${mealId} featuring ${dish.name}`}
          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: palette.badgeBg,
            color: palette.badgeText,
            outlineColor: palette.titleColor,
          }}
        >
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function getPhotoScaleClass(
  photo: { kind: 'plate' | 'bowl' | 'glass'; padded?: boolean },
  layout: 'tall' | 'wide' | 'compact',
): string {
  // Only compensate excess transparent borders on the 11 original cut-outs.
  // Tightly-cropped new WebP photos always render at native scale with object-contain.
  if (!photo.padded) return '';
  if (photo.kind === 'bowl') {
    return layout === 'tall' ? 'scale-[1.9]' : layout === 'wide' ? 'scale-[1.68]' : 'scale-[1.72]';
  }
  if (photo.kind === 'glass') {
    return layout === 'tall' ? 'scale-[1.68]' : layout === 'wide' ? 'scale-[1.58]' : 'scale-[1.58] translate-y-[6%]';
  }
  return layout === 'tall' ? 'scale-[1.24]' : layout === 'wide' ? 'scale-[1.15]' : 'scale-[1.22]';
}

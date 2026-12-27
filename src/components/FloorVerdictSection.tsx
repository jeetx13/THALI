import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  FLOORS,
  MIN_RATINGS,
  PLATE_CORNER_CLIP,
  RATING_DISCLAIMER,
  type FloorInfo,
} from '../data/menu';
import {
  RATINGS_WINDOW_LABEL,
  type FloorVerdict,
  type RatingsSyncState,
} from '../utils/ratings';

interface FloorVerdictSectionProps {
  verdicts: FloorVerdict[];
  activeFloorId: string;
  onChangeFloor: (floorId: string) => void;
  syncState: RatingsSyncState;
  syncError?: string;
  demoMode: boolean;
  onToggleDemo: () => void;
  onRetryAuth?: () => void;
  onRateFloor: (floorId: string) => void;
  reducedMotion: boolean;
}

const LEFT_TEAR_CLIP =
  'polygon(0% 0%, 51% 0%, 48% 8%, 53% 16%, 47% 25%, 52% 33%, 46% 42%, 53% 51%, 48% 60%, 54% 69%, 47% 78%, 52% 87%, 48% 95%, 50% 100%, 0% 100%)';

const RIGHT_TEAR_CLIP =
  'polygon(51% 0%, 100% 0%, 100% 100%, 50% 100%, 48% 95%, 52% 87%, 47% 78%, 54% 69%, 48% 60%, 53% 51%, 46% 42%, 52% 33%, 47% 25%, 53% 16%, 48% 8%)';

const FLOOR_CUTOUTS: Record<string, { left: string; right: string; leftAlt: string; rightAlt: string }> = {
  'floor-0': {
    left: '/food/opt/chole-bhature-plate.webp',
    right: '/food/opt/indian-veg-thali.webp',
    leftAlt: 'Chole bhature on a steel plate',
    rightAlt: 'Indian vegetarian thali on a steel plate',
  },
  'floor-1': {
    left: '/food/opt/idli-sambar-chutney.webp',
    right: '/food/opt/masala-dosa-plate.webp',
    leftAlt: 'Idli sambar on a steel plate',
    rightAlt: 'Masala dosa on a steel plate',
  },
  'floor-2': {
    left: '/food/opt/poha-plate.webp',
    right: '/food/opt/upma-chutney-plate.webp',
    leftAlt: 'Poha with sev on a steel plate',
    rightAlt: 'Upma with chutney on a steel plate',
  },
  'floor-3': {
    left: '/food/opt/omelette-bread-plate.webp',
    right: '/food/opt/stuffed-paratha-plate.webp',
    leftAlt: 'Omelette and toast on a steel plate',
    rightAlt: 'Stuffed paratha on a steel plate',
  },
  'floor-4': {
    left: '/food/opt/stuffed-paratha-plate.webp',
    right: '/food/opt/indian-veg-thali.webp',
    leftAlt: 'Stuffed paratha on a steel plate',
    rightAlt: 'Indian vegetarian thali on a steel plate',
  },
};

function PosterFace({
  verdict,
  syncState,
  syncError,
  demoMode,
  onRetryAuth,
  isStaticPreview = false,
}: {
  verdict: FloorVerdict;
  syncState: RatingsSyncState;
  syncError?: string;
  demoMode: boolean;
  onRetryAuth?: () => void;
  isStaticPreview?: boolean;
}) {
  const { floor, total, bestMeal, worstMeal, isTiedAcrossQualifying, qualifyingMealCount } =
    verdict;
  const cutouts = FLOOR_CUTOUTS[floor.id] ?? FLOOR_CUTOUTS['floor-0'];

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between overflow-hidden pl-4 pr-12 sm:px-12 md:px-14 pt-[106px] sm:pt-[118px] pb-[158px] sm:pb-[122px]"
      style={{ backgroundColor: floor.posterColor, color: floor.posterUiColor }}
    >
      {/* Sunburst + vignette + organic grain */}
      <div className="pointer-events-none absolute inset-0 poster-sunburst" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background: `radial-gradient(ellipse 68% 60% at 50% 42%, ${floor.posterHighlight} 0%, transparent 72%)`,
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-58"
        style={{
          background: `radial-gradient(ellipse 96% 88% at 50% 48%, transparent 45%, ${floor.posterDeep} 100%)`,
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%]"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${floor.posterDeep} 92%)`,
          opacity: 0.72,
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none wall-grain absolute inset-0 opacity-[0.6]" aria-hidden="true" />

      {/* Prominent SAMPLE DATA marker on every poster when Demo mode is on */}
      {demoMode && (
        <div
          className="relative z-20 self-start sm:self-center inline-flex items-center px-3.5 py-1.5 bg-[#E39A0B] text-[#4A0F12] text-xs md:text-[13px] font-bold tracking-[0.08em] uppercase shadow-[0_3px_0_#32090B]"
          aria-hidden={isStaticPreview}
        >
          SAMPLE DATA
        </div>
      )}

      {/* Center stacked floor poster headline + crisp verdict centerpiece */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center my-2">
        <h2
          className="font-display uppercase leading-[0.82] tracking-[-0.01em] select-none"
          style={{ color: floor.posterHeadlineColor }}
        >
          <span className="block text-[clamp(3.15rem,12.5vw,9rem)]">
            {floor.posterLines[0]}
          </span>
          <span className="block text-[clamp(3rem,11vw,8rem)]">
            {floor.posterLines[1]}
          </span>
        </h2>

        {/* Strict MIN_RATINGS verdict display — NO average or score below MIN_RATINGS */}
        <div
          className="relative z-20 mt-4 sm:mt-5 px-5 sm:px-7 py-3.5 sm:py-4 max-w-[540px] w-full"
          style={{
            backgroundColor:
              floor.id === 'floor-2' ? 'rgba(74, 15, 18, 0.92)' : 'rgba(251, 231, 194, 0.95)',
            color: floor.id === 'floor-2' ? '#FBE7C2' : '#4A0F12',
            boxShadow: '0 6px 0 rgba(36, 7, 6, 0.35)',
          }}
        >
          {!demoMode && syncState !== 'ready' ? (
            <div className="py-1">
              <p className="font-display text-2xl sm:text-[1.9rem] leading-tight">
                {syncState === 'loading'
                  ? 'Loading shared ratings…'
                  : syncState === 'offline'
                    ? 'You are offline.'
                    : 'Shared ratings unavailable.'}
              </p>
              <p className="mt-1 text-xs md:text-[13px] font-medium opacity-90">
                {syncState === 'loading'
                  ? `Connecting to ${RATINGS_WINDOW_LABEL.toLowerCase()} of live ratings.`
                  : syncError ??
                    (syncState === 'offline'
                      ? 'Verdicts will resume as soon as you reconnect.'
                      : 'Could not load live ratings right now.')}
              </p>
              {syncState === 'error' && onRetryAuth && !isStaticPreview && (
                <button
                  type="button"
                  onClick={onRetryAuth}
                  className="mt-2.5 px-3.5 py-1.5 bg-[#BF2413] text-[#FBE7C2] text-xs md:text-[13px] font-bold uppercase tracking-[0.04em] shadow-[0_3px_0_#32090B] hover:bg-[#A31B0E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
                >
                  Retry
                </button>
              )}
            </div>
          ) : total.hasEnough && total.average !== null ? (
            <div>
              <div className="flex items-baseline justify-center gap-2.5 flex-wrap">
                <span className="font-display text-4xl sm:text-5xl leading-none tabular-nums">
                  {total.average.toFixed(1)}
                </span>
                <span className="text-sm font-bold opacity-85">
                  out of 5 · {total.count} ratings · {RATINGS_WINDOW_LABEL}
                </span>
              </div>

              <div className="mt-2.5 pt-2.5 border-t border-current/20 text-xs md:text-[13.5px] font-semibold">
                {qualifyingMealCount < 2 ? (
                  <span>
                    Compare best &amp; worst once at least 2 meals reach {MIN_RATINGS} ratings each.
                  </span>
                ) : isTiedAcrossQualifying ? (
                  <span>No clear best or worst — qualifying meals are tied.</span>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                    {bestMeal && (
                      <span>
                        Best: <strong>{bestMeal.label}</strong> ({bestMeal.average.toFixed(1)})
                      </span>
                    )}
                    {worstMeal && (
                      <span>
                        Worst: <strong>{worstMeal.label}</strong> ({worstMeal.average.toFixed(1)})
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-1">
              <p className="font-display text-2xl sm:text-[1.9rem] leading-tight">
                {total.statusText}
              </p>
              <p className="mt-1 text-xs md:text-[13px] font-medium opacity-85">
                No score shown until {MIN_RATINGS} ratings are recorded on this floor.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Flanking transparent PNG cut-outs */}
      <div className="pointer-events-none hidden sm:block absolute bottom-[8%] left-[-3%] md:left-[2%] w-[30%] max-w-[340px] z-10">
        <img
          src={cutouts.left}
          alt={cutouts.leftAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="block w-full h-auto"
          style={{ clipPath: PLATE_CORNER_CLIP, transform: 'rotate(-4deg)' }}
        />
      </div>
      <div className="pointer-events-none hidden sm:block absolute bottom-[8%] right-[-3%] md:right-[2%] w-[30%] max-w-[340px] z-10">
        <img
          src={cutouts.right}
          alt={cutouts.rightAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="block w-full h-auto"
          style={{ clipPath: PLATE_CORNER_CLIP, transform: 'rotate(4deg)' }}
        />
      </div>
    </div>
  );
}

/**
 * Connected Section C: Loud full-screen Floor Verdict posters (one per floor).
 * Tears straight down the middle to reveal the next floor poster underneath.
 * Supports right-edge tear tab, swipe, and square floor number buttons.
 */
export function FloorVerdictSection({
  verdicts,
  activeFloorId,
  onChangeFloor,
  syncState,
  syncError,
  demoMode,
  onToggleDemo,
  onRetryAuth,
  onRateFloor,
  reducedMotion,
}: FloorVerdictSectionProps) {
  const [tearing, setTearing] = useState<{
    outgoing: FloorVerdict;
    targetFloorId: string;
  } | null>(null);

  const leftHalfRef = useRef<HTMLDivElement>(null);
  const rightHalfRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<SVGSVGElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);

  const currentIdx = Math.max(
    0,
    verdicts.findIndex((v) => v.floor.id === activeFloorId),
  );
  const currentVerdict = verdicts[currentIdx] ?? verdicts[0];
  const currentFloor: FloorInfo = currentVerdict.floor;

  const triggerTearTo = (targetFloorId: string) => {
    if (targetFloorId === activeFloorId || tearing) return;
    if (reducedMotion) {
      onChangeFloor(targetFloorId);
      return;
    }
    const outgoing = currentVerdict;
    setTearing({ outgoing, targetFloorId });
    // Swap the underlying poster immediately so it peeks through the jagged rip!
    onChangeFloor(targetFloorId);
  };

  const handleNext = () => {
    const nextIdx = (currentIdx + 1) % verdicts.length;
    triggerTearTo(verdicts[nextIdx].floor.id);
  };

  const handlePrev = () => {
    const prevIdx = (currentIdx - 1 + verdicts.length) % verdicts.length;
    triggerTearTo(verdicts[prevIdx].floor.id);
  };

  useEffect(() => {
    if (!tearing) return;
    const tl = gsap.timeline({
      onComplete: () => setTearing(null),
    });

    if (seamRef.current) {
      tl.fromTo(
        seamRef.current,
        { opacity: 0, scaleY: 0.2, transformOrigin: 'center top' },
        { opacity: 1, scaleY: 1, duration: 0.22, ease: 'power3.out' },
        0,
      ).to(seamRef.current, { opacity: 0, duration: 0.18 }, 0.3);
    }

    if (leftHalfRef.current && rightHalfRef.current) {
      tl.to(
        leftHalfRef.current,
        {
          x: '-62%',
          y: '12%',
          rotation: -8,
          duration: 0.85,
          ease: 'power3.inOut',
        },
        0.1,
      ).to(
        rightHalfRef.current,
        {
          x: '62%',
          y: '15%',
          rotation: 9,
          duration: 0.85,
          ease: 'power3.inOut',
        },
        0.1,
      );
    }

    return () => {
      tl.kill();
    };
  }, [tearing]);

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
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
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <section
      id="verdict"
      data-testid="floor-verdict-section"
      data-active-floor={currentFloor.id}
      aria-label={`Floor verdict: ${currentFloor.label}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative min-h-[100dvh] h-[100dvh] w-full overflow-hidden touch-pan-y select-none"
    >
      {/* Active underlying poster (revealed as the old poster tears apart) */}
      <PosterFace
        verdict={currentVerdict}
        syncState={syncState}
        syncError={syncError}
        demoMode={demoMode}
        onRetryAuth={onRetryAuth}
      />

      {/* Outgoing torn poster split cleanly down the jagged middle */}
      {tearing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          <div
            ref={leftHalfRef}
            className="absolute inset-0 will-change-transform"
            style={{ clipPath: LEFT_TEAR_CLIP }}
          >
            <PosterFace
              verdict={tearing.outgoing}
              syncState={syncState}
              syncError={syncError}
              demoMode={demoMode}
              isStaticPreview
            />
          </div>
          <div
            ref={rightHalfRef}
            className="absolute inset-0 will-change-transform"
            style={{ clipPath: RIGHT_TEAR_CLIP }}
          >
            <PosterFace
              verdict={tearing.outgoing}
              syncState={syncState}
              syncError={syncError}
              demoMode={demoMode}
              isStaticPreview
            />
          </div>

          {/* Crisp cream paper-rip flash along the center jagged seam */}
          <svg
            ref={seamRef}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <polyline
              points="51,0 48,8 53,16 47,25 52,33 46,42 53,51 48,60 54,69 47,78 52,87 48,95 50,100"
              fill="none"
              stroke="#FBE7C2"
              strokeWidth="2.2"
            />
          </svg>
        </div>
      )}

      {/* Top quiet header row: disclaimer + Demo data switch (safely below fixed navbar) */}
      <div className="pointer-events-none absolute top-[calc(58px+env(safe-area-inset-top))] sm:top-[calc(76px+env(safe-area-inset-top))] inset-x-4 sm:inset-x-9 z-40 flex items-center justify-between gap-3">
        <p
          className="text-[13px] font-semibold leading-snug max-w-[30ch] sm:max-w-none"
          style={{ color: currentFloor.posterUiColor, opacity: 0.96 }}
        >
          {RATING_DISCLAIMER}
        </p>

        <button
          type="button"
          role="switch"
          aria-checked={demoMode}
          onClick={onToggleDemo}
          className="pointer-events-auto flex items-center gap-2 min-h-[44px] px-3 py-2 bg-[#FBE7C2] text-[#4A0F12] text-xs md:text-[13px] font-bold shadow-[0_3px_0_#32090B] hover:bg-[#FFF2D8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2]"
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

      {/* Right-edge hanging vertical "Tear it off" paper tab (matches 13-offer!) */}
      <button
        type="button"
        onClick={handleNext}
        aria-label="Tear poster to reveal next floor"
        className="tear-tab-left-edge absolute right-0 top-[52%] sm:top-1/2 -translate-y-1/2 z-40 flex items-center justify-center w-[44px] h-[104px] sm:h-[126px] bg-[#FBE7C2] text-[#4A0F12] shadow-[-4px_6px_16px_rgba(20,4,3,0.35)] hover:bg-[#FFF2D8] transition-transform hover:-translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#4A0F12]"
      >
        <span
          className="text-xs md:text-[13px] font-bold tracking-[0.04em] whitespace-nowrap"
          style={{ writingMode: 'vertical-rl' }}
        >
          Tear it off
        </span>
      </button>

      {/* Bottom 3-zone verdict controls (matching 13-offer!) */}
      <div
        className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] inset-x-0 sm:inset-x-9 z-40 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-5"
        style={{ color: currentFloor.posterUiColor }}
      >
        {/* Bottom-left: Floor name & count/status */}
        <div className="min-w-0 sm:max-w-[28ch]">
          <div className="font-display text-2xl sm:text-[1.9rem] leading-none">
            {currentFloor.label}
          </div>
          <p className="mt-1 text-xs md:text-[13.5px] leading-snug opacity-92">
            {!demoMode && syncState !== 'ready'
              ? syncState === 'loading'
                ? 'Loading ratings…'
                : syncState === 'offline'
                  ? 'Offline — paused'
                  : 'Ratings unavailable'
              : currentVerdict.total.hasEnough
                ? `${currentVerdict.total.count} ratings · ${RATINGS_WINDOW_LABEL}`
                : currentVerdict.total.statusText}
          </p>
        </div>

        {/* Bottom-center: Square coloured numbered floor buttons */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2" role="tablist" aria-label="Select hostel floor">
          {FLOORS.map((floor) => {
            const active = floor.id === activeFloorId;
            return (
              <button
                key={floor.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View ${floor.label}`}
                onClick={() => triggerTearTo(floor.id)}
                className={`flex items-center justify-center w-11 h-11 rounded-[6px] font-display text-lg sm:text-xl leading-none border-2 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2] ${
                  active
                    ? 'scale-110 -rotate-3 border-[#FBE7C2] shadow-[0_4px_0_rgba(24,6,4,0.42)]'
                    : 'opacity-85 hover:opacity-100 border-[#FBE7C2]/70'
                }`}
                style={{
                  backgroundColor: floor.numberBadgeBg,
                  color: floor.numberBadgeText,
                }}
              >
                {floor.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Bottom-right: Rate this floor button */}
        <button
          type="button"
          onClick={() => onRateFloor(currentFloor.id)}
          className="px-5 sm:px-6 py-3 rounded-[8px] font-bold text-sm sm:text-[15px] shadow-[0_4px_0_#32090B] hover:opacity-95 active:translate-y-[2px] transition-all whitespace-nowrap w-full sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2]"
          style={{
            backgroundColor: currentFloor.accentCtaBg,
            color: currentFloor.accentCtaText,
          }}
        >
          Rate this floor
        </button>
      </div>
    </section>
  );
}

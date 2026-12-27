import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import {
  FLOORS,
  MEAL_ORDER,
  MEALS,
  RATING_DISCLAIMER,
  SAMPLE_RATINGS,
  WEEKLY_MENU,
  type MealId,
  type RatingRecord,
  type RatingRecordMap,
} from './data/menu';
import { getTodayDayIndexIst } from './utils/menuBook';
import {
  classifyFirebaseError,
  computeAllFloorVerdicts,
  computeMealSummary,
  getIstLastDaysBounds,
  getLatestStartedSlot,
  getNextMealId,
  getPrevMealId,
  makeRatingDocId,
  makeVoteKey,
  RATINGS_WINDOW_DAYS,
  RATINGS_WINDOW_LABEL,
  validateRatingDraft,
  type RatingDraft,
  type RatingsSyncState,
} from './utils/ratings';
import { WallAtmosphere } from './components/WallAtmosphere';
import { Preloader } from './components/Preloader';
import { Navbar, type ActiveSection } from './components/Navbar';
import { FoodComposition } from './components/FoodComposition';

const MenuBookSection = lazy(() =>
  import('./components/MenuBookSection').then((m) => ({ default: m.MenuBookSection })),
);
const DishRangeSection = lazy(() =>
  import('./components/DishRangeSection').then((m) => ({ default: m.DishRangeSection })),
);
const RatingDialSection = lazy(() =>
  import('./components/RatingDialSection').then((m) => ({ default: m.RatingDialSection })),
);
const FloorVerdictSection = lazy(() =>
  import('./components/FloorVerdictSection').then((m) => ({ default: m.FloorVerdictSection })),
);
const FooterFinaleSection = lazy(() =>
  import('./components/FooterFinaleSection').then((m) => ({ default: m.FooterFinaleSection })),
);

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

  // Shared live Firestore ratings (never mix with demo data, never fall back to fake data)
  const [now, setNow] = useState<Date>(() => new Date());
  const [authUid, setAuthUid] = useState<string | null>(null);
  const [authRetryKey, setAuthRetryKey] = useState<number>(0);
  const [listenerRetryKey, setListenerRetryKey] = useState<number>(0);
  const [sharedRatings, setSharedRatings] = useState<RatingRecord[]>([]);
  const [myVotes, setMyVotes] = useState<RatingRecordMap>({});
  const [syncState, setSyncState] = useState<RatingsSyncState>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'loading',
  );
  const [syncError, setSyncError] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [demoMode, setDemoMode] = useState<boolean>(false);

  const [activeMealId, setActiveMealId] = useState<MealId>('breakfast');
  const [activeRangeMealId, setActiveRangeMealId] = useState<MealId>('lunch');
  const [activeSection, setActiveSection] = useState<ActiveSection>('hero');
  const [preferredRateMealId, setPreferredRateMealId] = useState<MealId | null>(null);
  const [rateRequestKey, setRateRequestKey] = useState<number>(0);
  const [preferredRateFloorId, setPreferredRateFloorId] = useState<string>(FLOORS[1].id);
  const [activeVerdictFloorId, setActiveVerdictFloorId] = useState<string>(FLOORS[0].id);

  const headlineRef = useRef<HTMLDivElement>(null);
  const authUidRef = useRef<string | null>(null);
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);

  authUidRef.current = authUid;

  // Refresh current time every minute so meals unlock and the week rolls over without reload
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeMeal = MEALS[activeMealId];
  const todayMenu = useMemo(() => WEEKLY_MENU[getTodayDayIndexIst(now)], [now]);
  const todayMealDishesText = `${todayMenu[activeMealId].join(', ')}.`;
  const last28Bounds = useMemo(
    () => getIstLastDaysBounds(now, RATINGS_WINDOW_DAYS),
    [now],
  );

  // Keep demo data strictly isolated from live Firestore ratings
  const activeRecords: RatingRecord[] = useMemo(
    () => (demoMode ? SAMPLE_RATINGS : sharedRatings),
    [demoMode, sharedRatings],
  );

  const heroMealSummary = useMemo(
    () => computeMealSummary(activeRecords, activeMealId),
    [activeRecords, activeMealId],
  );

  const heroStatusText = !demoMode && syncState !== 'ready'
    ? syncState === 'loading'
      ? 'Loading ratings…'
      : syncState === 'offline'
        ? 'Offline — ratings paused'
        : 'Ratings unavailable'
    : heroMealSummary.statusText;

  const floorVerdicts = useMemo(
    () => computeAllFloorVerdicts(activeRecords),
    [activeRecords],
  );

  const activeVerdictFloor =
    FLOORS.find((f) => f.id === activeVerdictFloorId) ?? FLOORS[0];

  const navbarLogoColor = useMemo(() => {
    if (activeSection === 'footer') return '#4A0F12';
    if (activeSection === 'range') return activeRangeMealId === 'breakfast' ? '#4A0F12' : '#FBE7C2';
    if (activeSection === 'menu' || activeSection === 'rate') return '#FBE7C2';
    if (activeSection === 'verdict') return activeVerdictFloor.posterUiColor;
    return activeMeal.uiColor;
  }, [activeSection, activeRangeMealId, activeMeal.uiColor, activeVerdictFloor.posterUiColor]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track browser online / offline status and retry anonymous auth on reconnect
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncError(undefined);
      if (!authUidRef.current) {
        setAuthRetryKey((k) => k + 1);
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncState('offline');
      setSyncError('You are offline. Live ratings will sync once you reconnect.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetryAuth = useCallback(() => {
    setSyncError(undefined);
    if (!authUidRef.current) {
      setAuthRetryKey((k) => k + 1);
    } else {
      setListenerRetryKey((k) => k + 1);
    }
  }, []);

  // Lazily load Firebase after first paint/idle so hero stays fast on mobile data
  useEffect(() => {
    if (!isOnline) {
      setSyncState('offline');
      setSyncError('You are offline. Live ratings will sync once you reconnect.');
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const loadAuth = () => {
      if (cancelled) return;
      import('./services/ratingsService')
        .then(({ startAnonymousAuth }) => {
          if (cancelled) return;
          unsubscribe = startAnonymousAuth({
            onReady: (user) => {
              if (cancelled) return;
              setAuthUid(user.uid);
              setSyncError(undefined);
            },
            onError: (error) => {
              if (cancelled) return;
              const classified = classifyFirebaseError(error);
              setSyncState(classified.kind);
              setSyncError(classified.message);
            },
          });
        })
        .catch((error) => {
          if (cancelled) return;
          const classified = classifyFirebaseError(error);
          setSyncState(classified.kind);
          setSyncError(classified.message);
        });
    };

    setSyncState('loading');
    const win = typeof window !== 'undefined' ? (window as Window & {
      requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
      cancelIdleCallback?: (id: number) => void;
    }) : undefined;

    if (authRetryKey > 0 || !win) {
      loadAuth();
    } else if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(loadAuth, { timeout: 1500 });
    } else {
      timerId = globalThis.setTimeout(loadAuth, 250);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined && typeof win?.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) globalThis.clearTimeout(timerId);
      unsubscribe?.();
    };
  }, [authRetryKey, isOnline]);

  // Live Firestore listener scoped to the last 28 days in Asia/Kolkata (resubscribes on IST day rollover)
  useEffect(() => {
    if (!authUid) return;
    if (!isOnline) {
      setSyncState('offline');
      setSyncError('You are offline. Live ratings will sync once you reconnect.');
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    setSyncState('loading');
    import('./services/ratingsService')
      .then(({ subscribeToRecentRatings }) => {
        if (cancelled) return;
        unsubscribe = subscribeToRecentRatings({
          now: new Date(),
          uid: authUid,
          onData: ({ sharedRecords, myVotes: ownVotes, fromCache }) => {
            if (cancelled) return;
            setSharedRatings(sharedRecords);
            setMyVotes(ownVotes);
            if (fromCache && typeof navigator !== 'undefined' && !navigator.onLine) {
              setSyncState('offline');
              setSyncError('You are offline. Showing cached data paused until reconnect.');
            } else {
              setSyncState('ready');
              setSyncError(undefined);
            }
          },
          onError: (error) => {
            if (cancelled) return;
            const classified = classifyFirebaseError(error);
            setSyncState(classified.kind);
            setSyncError(classified.message);
          },
        });
      })
      .catch((error) => {
        if (cancelled) return;
        const classified = classifyFirebaseError(error);
        setSyncState(classified.kind);
        setSyncError(classified.message);
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [authUid, isOnline, last28Bounds.startDateIso, last28Bounds.endDateIso, listenerRetryKey]);

  // Track which full-screen section is currently in view for Navbar highlight & logo contrast
  useEffect(() => {
    const updateActiveSection = () => {
      const menuEl = document.getElementById('menu-book');
      const rangeEl = document.getElementById('dish-range');
      const rateEl = document.getElementById('rate');
      const verdictEl = document.getElementById('verdict');
      const footerEl = document.getElementById('footer-finale');
      const marker = window.scrollY + window.innerHeight * 0.35;

      if (footerEl && marker >= footerEl.offsetTop) {
        setActiveSection('footer');
      } else if (verdictEl && marker >= verdictEl.offsetTop) {
        setActiveSection('verdict');
      } else if (rateEl && marker >= rateEl.offsetTop) {
        setActiveSection('rate');
      } else if (rangeEl && marker >= rangeEl.offsetTop) {
        setActiveSection('range');
      } else if (menuEl && marker >= menuEl.offsetTop) {
        setActiveSection('menu');
      } else {
        setActiveSection('hero');
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  const scrollToElement = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    },
    [reducedMotion],
  );

  const selectMeal = useCallback(
    (mealId: MealId, shouldScrollHero = false) => {
      setActiveMealId(mealId);
      if (shouldScrollHero) {
        scrollToElement('hero');
      }
    },
    [scrollToElement],
  );

  const handleNextMeal = useCallback(() => {
    setActiveMealId((curr) => getNextMealId(curr));
  }, []);

  const handlePrevMeal = useCallback(() => {
    setActiveMealId((curr) => getPrevMealId(curr));
  }, []);

  const jumpToRateFor = useCallback(
    (mealId: MealId, floorId?: string) => {
      setPreferredRateMealId(mealId);
      setRateRequestKey((k) => k + 1);
      if (floorId) setPreferredRateFloorId(floorId);
      scrollToElement('rate');
    },
    [scrollToElement],
  );

  const jumpToVerdictFor = useCallback(
    (floorId?: string) => {
      if (floorId) setActiveVerdictFloorId(floorId);
      scrollToElement('verdict');
    },
    [scrollToElement],
  );

  const handleSubmitVote = useCallback(
    async (draft: RatingDraft) => {
      const submitNow = new Date();
      const validation = validateRatingDraft(draft, submitNow);
      if (!validation.ok) {
        return { ok: false, error: validation.error };
      }

      if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        setSyncState('offline');
        const message = 'You are offline. Your rating was not saved — reconnect and try again.';
        setSyncError(message);
        return { ok: false, error: message };
      }

      if (!authUid) {
        const message =
          syncError ?? 'Still connecting to anonymous ratings session. Please try again.';
        return { ok: false, error: message };
      }

      const existing = myVotes[makeVoteKey(draft.dateIso, draft.mealId)];
      setIsSaving(true);
      try {
        const { saveRatingToFirestore } = await import('./services/ratingsService');
        const docId = await saveRatingToFirestore(authUid, draft);
        const record: RatingRecord = {
          id: docId || makeRatingDocId(authUid, draft.dateIso, draft.mealId),
          dateIso: draft.dateIso,
          mealId: draft.mealId,
          floorId: draft.floorId,
          score: draft.score,
          updatedAt: submitNow.toISOString(),
        };
        return {
          ok: true,
          record,
          replaced: Boolean(existing),
          previousFloorId: existing?.floorId,
        };
      } catch (error) {
        const classified = classifyFirebaseError(error);
        if (classified.kind === 'offline') {
          setSyncState('offline');
          setSyncError(classified.message);
        }
        return {
          ok: false,
          error:
            classified.kind === 'offline'
              ? 'Save failed — you appear to be offline. Please reconnect and try again.'
              : `Save failed — ${classified.message}`,
        };
      } finally {
        setIsSaving(false);
      }
    },
    [authUid, isOnline, myVotes, syncError],
  );

  // Keyboard navigation (ArrowLeft / ArrowRight) strictly when near hero and no input focused
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (activeSection !== 'hero') return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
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
  }, [activeSection, handleNextMeal, handlePrevMeal]);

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
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden select-none">
      {!preloaderDone && (
        <Preloader
          reducedMotion={reducedMotion}
          onComplete={() => setPreloaderDone(true)}
        />
      )}

      <Navbar
        activeMealId={activeMealId}
        activeSection={activeSection}
        logoColor={navbarLogoColor}
        onSelectMeal={(mealId) => selectMeal(mealId, true)}
        onJumpToMenu={() => scrollToElement('menu-book')}
        onJumpToVerdict={() => jumpToVerdictFor()}
        onJumpToRate={() => jumpToRateFor(activeMealId)}
        onResetHome={() => {
          selectMeal('breakfast', true);
        }}
        hideLogo={!preloaderDone}
      />

      {/* Full-screen single-meal hero */}
      <main
        id="hero"
        data-active-meal={activeMealId}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStartX.current = null;
          swipeStartY.current = null;
        }}
        className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden wall-transition pt-[calc(58px+env(safe-area-inset-top))] md:pt-[calc(68px+env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-6 md:pb-8 touch-pan-y"
        style={{ backgroundColor: activeMeal.wallColor }}
        aria-label={`${activeMeal.label} mess menu`}
      >
        <WallAtmosphere meal={activeMeal} />

        {/* Center stage: Giant display headline BEHIND layered transparent food cut-outs */}
        <section className="relative flex-1 flex flex-col justify-end md:justify-center items-center w-full px-2 sm:px-6 overflow-visible pb-1 md:pb-0">
          {/* Giant display headline behind food */}
          <div
            ref={headlineRef}
            className="pointer-events-none absolute inset-x-0 top-1 sm:top-[3%] md:top-[12%] z-10 flex flex-col items-center justify-start md:justify-center text-center leading-none"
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
                <span key={line} className="text-[22vw] sm:text-[25vw] leading-[0.82]">
                  {line}
                </span>
              ))}
            </span>
          </div>

          {/* Layered transparent cut-out composition overlapping lower half of the headline */}
          <div className="relative z-20 w-full mt-[11vh] sm:mt-[12vh] md:mt-[clamp(64px,13vh,160px)] flex items-end justify-center">
            <FoodComposition
              meal={activeMeal}
              reducedMotion={reducedMotion}
              holdEntrance={!preloaderDone}
            />
          </div>
        </section>

        {/* Bottom hero bar: strictly 3 quiet zones (matches reference screenshots) */}
        <footer
          className="relative z-30 w-full pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-7 md:px-9 pt-2 sm:pt-3"
          style={{ color: activeMeal.uiColor }}
        >
          {/* Desktop 3-zone bar */}
          <div className="hidden md:grid grid-cols-[1.2fr_auto_1.15fr] items-end gap-6 w-full">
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
                {todayMealDishesText}
              </p>
              <span
                className="mt-1 inline-block text-[13px] font-semibold uppercase tracking-[0.06em]"
                style={{ color: activeMeal.uiColor, opacity: 0.94 }}
              >
                Illustrative images
              </span>
            </div>

            {/* Bottom center: Underlined text switcher with arrows */}
            <div
              className="flex items-center justify-center gap-4 pb-1"
              role="tablist"
              aria-label="Switch meal"
            >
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

            {/* Bottom right: Strict threshold-gated rating + disclaimer + cream CTA button */}
            <div className="flex flex-col items-end gap-1.5 min-w-0">
              <div className="flex flex-col lg:flex-row items-end lg:items-center justify-end gap-1.5 lg:gap-4">
                <button
                  type="button"
                  onClick={() => jumpToVerdictFor()}
                  className="text-right hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4"
                  style={{ outlineColor: activeMeal.uiColor }}
                >
                  {!demoMode && syncState !== 'ready' ? (
                    <span className="block text-[13px] font-bold leading-tight whitespace-nowrap">
                      {heroStatusText}
                    </span>
                  ) : heroMealSummary.hasEnough && heroMealSummary.average !== null ? (
                    <span className="flex flex-col items-end">
                      {demoMode && (
                        <span className="px-1.5 py-0.5 mb-0.5 bg-[#360A0D] text-[#FBE7C2] text-[13px] font-bold tracking-[0.06em] uppercase">
                          SAMPLE DATA
                        </span>
                      )}
                      <span className="flex items-baseline gap-1.5 tabular-nums">
                        <Star
                          className="w-5 h-5 self-center -translate-y-[1px]"
                          style={{ fill: activeMeal.uiColor, color: activeMeal.uiColor }}
                          aria-hidden="true"
                        />
                        <span className="font-display text-[clamp(2.2rem,3.4vw,3.1rem)] leading-[0.88]">
                          {heroMealSummary.average.toFixed(1)}
                        </span>
                      </span>
                      <span
                        className="text-[13px] font-semibold uppercase tracking-[0.05em]"
                        style={{ color: activeMeal.uiColor, opacity: 0.92 }}
                      >
                        {RATINGS_WINDOW_LABEL}
                      </span>
                    </span>
                  ) : (
                    <span className="block text-[13px] font-bold leading-tight whitespace-nowrap">
                      {heroMealSummary.statusText}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => jumpToRateFor(activeMealId)}
                  className="thali-cta-btn px-6 py-3.5 rounded-[8px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0"
                  style={{ outlineColor: activeMeal.uiColor }}
                >
                  Rate this meal
                </button>
              </div>
              <p
                className="text-[13px] font-semibold leading-snug text-right max-w-[44ch]"
                style={{ color: activeMeal.uiColor, opacity: 0.94 }}
              >
                {RATING_DISCLAIMER}
              </p>
            </div>
          </div>

          {/* Phone layout (360x640 optimized): thumb-friendly stacked bottom controls */}
          <div className="flex md:hidden flex-col gap-1.5 w-full">
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0 flex-1 pr-1">
                <div className="font-display text-[2rem] leading-[0.88] tabular-nums">
                  {activeMeal.servingTimeBig}
                </div>
                <p
                  className="mt-0.5 text-[12px] leading-[1.24] font-medium"
                  style={{ color: activeMeal.uiMutedColor }}
                >
                  {todayMealDishesText}
                </p>
                <span
                  className="mt-0.5 inline-block text-[13px] font-semibold uppercase tracking-[0.04em]"
                  style={{ color: activeMeal.uiColor, opacity: 0.94 }}
                >
                  Illustrative images
                </span>
              </div>

              <button
                type="button"
                onClick={() => jumpToVerdictFor()}
                className="flex flex-col items-end justify-end shrink-0 min-h-[44px] min-w-[44px] max-w-[152px] text-right focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ outlineColor: activeMeal.uiColor }}
              >
                {!demoMode && syncState !== 'ready' ? (
                  <span className="text-[12px] font-bold leading-tight text-balance">
                    {heroStatusText}
                  </span>
                ) : heroMealSummary.hasEnough && heroMealSummary.average !== null ? (
                  <>
                    {demoMode && (
                      <span className="px-1.5 py-0.5 mb-0.5 bg-[#360A0D] text-[#FBE7C2] text-[12px] font-bold tracking-[0.05em] uppercase">
                        SAMPLE DATA
                      </span>
                    )}
                    <span className="flex items-center gap-1 tabular-nums">
                      <Star
                        className="w-4 h-4"
                        style={{ fill: activeMeal.uiColor, color: activeMeal.uiColor }}
                        aria-hidden="true"
                      />
                      <span className="font-display text-[1.9rem] leading-none">
                        {heroMealSummary.average.toFixed(1)}
                      </span>
                    </span>
                    <span
                      className="text-[12px] font-semibold uppercase tracking-[0.04em]"
                      style={{ color: activeMeal.uiColor, opacity: 0.92 }}
                    >
                      {RATINGS_WINDOW_LABEL}
                    </span>
                  </>
                ) : (
                  <span className="text-[12px] font-bold leading-tight text-balance">
                    {heroMealSummary.statusText}
                  </span>
                )}
              </button>
            </div>

            <p
              className="text-[13px] font-semibold leading-snug"
              style={{ color: activeMeal.uiColor, opacity: 0.94 }}
            >
              {RATING_DISCLAIMER}
            </p>

            {/* Underlined meal switcher near thumb */}
            <div className="flex items-center justify-between gap-1" role="tablist" aria-label="Switch meal">
              <button
                type="button"
                onClick={handlePrevMeal}
                aria-label="Previous meal"
                className="flex items-center justify-center w-11 h-11 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ color: activeMeal.uiColor, outlineColor: activeMeal.uiColor }}
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="flex items-center justify-center gap-2 sm:gap-4">
                {MEAL_ORDER.map((mealId) => {
                  const isActive = mealId === activeMealId;
                  return (
                    <button
                      key={mealId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectMeal(mealId)}
                      className="relative inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-1.5 text-[14px] font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{
                        color: activeMeal.uiColor,
                        opacity: isActive ? 1 : 0.78,
                        outlineColor: activeMeal.uiColor,
                      }}
                    >
                      {MEALS[mealId].label}
                      <span
                        aria-hidden="true"
                        className="absolute left-1 right-1 bottom-1.5 h-[3px]"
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
                className="flex items-center justify-center w-11 h-11 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ color: activeMeal.uiColor, outlineColor: activeMeal.uiColor }}
              >
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Full-width cream button at the bottom */}
            <button
              type="button"
              onClick={() => jumpToRateFor(activeMealId)}
              className="thali-cta-btn w-full py-3 px-6 rounded-[8px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: activeMeal.uiColor }}
            >
              Rate this meal
            </button>
          </div>
        </footer>
      </main>

      {/* Printed weekly menu book on a wooden table with 3D CSS page turns */}
      <Suspense fallback={<div className="min-h-[100dvh] wood-table-surface" aria-hidden="true" />}>
        <MenuBookSection
          now={now}
          activeRecords={activeRecords}
          syncState={syncState}
          demoMode={demoMode}
          onToggleDemo={() => setDemoMode((prev) => !prev)}
          onRateMeal={(mealId) => jumpToRateFor(mealId)}
          reducedMotion={reducedMotion}
          isKeyboardActive={activeSection === 'menu'}
        />
      </Suspense>

      {/* Bento dish range section after the Menu Book: Breakfast / Lunch / Dinner tabs with flipping cards */}
      <Suspense fallback={<div className="min-h-[100dvh] bg-[#BF2413]" aria-hidden="true" />}>
        <DishRangeSection
          onRateMeal={(mealId) => jumpToRateFor(mealId)}
          onActiveMealWallChange={setActiveRangeMealId}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      {/* Connected Sections A & B: Analog kitchen-scale Rating Dial + Stamped "RATED" paper slip */}
      <Suspense fallback={<div className="min-h-[100dvh] bg-[#0F6B45]" aria-hidden="true" />}>
        <RatingDialSection
          now={now}
          myVotes={myVotes}
          syncState={syncState}
          syncError={syncError}
          isSaving={isSaving}
          demoMode={demoMode}
          onToggleDemo={() => setDemoMode((prev) => !prev)}
          onRetryAuth={handleRetryAuth}
          preferredMealId={preferredRateMealId}
          rateRequestKey={rateRequestKey}
          preferredFloorId={preferredRateFloorId}
          onSubmitVote={handleSubmitVote}
          onJumpToVerdict={(floorId) => jumpToVerdictFor(floorId)}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      {/* Connected Section C: Full-screen Floor Verdict posters that tear down the middle */}
      <Suspense fallback={<div className="min-h-[100dvh] bg-[#BF2413]" aria-hidden="true" />}>
        <FloorVerdictSection
          verdicts={floorVerdicts}
          activeFloorId={activeVerdictFloorId}
          onChangeFloor={setActiveVerdictFloorId}
          syncState={syncState}
          syncError={syncError}
          demoMode={demoMode}
          onToggleDemo={() => setDemoMode((prev) => !prev)}
          onRetryAuth={handleRetryAuth}
          onRateFloor={(floorId) => jumpToRateFor(activeMealId, floorId)}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      {/* Final sunlit static screen: solid 3D THALI letters + grounded mess food clusters */}
      <Suspense fallback={<div className="min-h-[40vh] bg-[#E39A0B]" aria-hidden="true" />}>
        <FooterFinaleSection
          onNavigate={(target) => {
            if (target === 'breakfast' || target === 'lunch' || target === 'dinner') {
              selectMeal(target, true);
            } else {
              scrollToElement(target);
            }
          }}
          onRateTodaysMeal={() => {
            const latest = getLatestStartedSlot(now);
            jumpToRateFor(latest ? latest.mealId : 'breakfast');
          }}
        />
      </Suspense>
    </div>
  );
}

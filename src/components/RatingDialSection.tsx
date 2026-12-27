import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, Lock, RotateCcw, ArrowDown } from 'lucide-react';
import {
  CREAM,
  FLOORS,
  MEALS,
  MIN_RATINGS,
  RATING_DISCLAIMER,
  RATING_WALL_COLOR,
  type MealId,
  type RatingRecord,
  type RatingRecordMap,
} from '../data/menu';
import {
  formatShortIstDate,
  getLatestStartedSlot,
  getLatestStartedSlotToday,
  getRatingAngleDeg,
  getRatingSubmitState,
  getWeekMealSlots,
  makeVoteKey,
  RATINGS_WINDOW_LABEL,
  validateRatingDraft,
  type RatingDraft,
  type RatingsSyncState,
} from '../utils/ratings';
import { BrandMark } from './BrandMark';

interface StampedConfirmation {
  record: RatingRecord;
  replaced: boolean;
  previousFloorLabel?: string;
}

export interface SubmitVoteResult {
  ok: boolean;
  error?: string;
  record?: RatingRecord;
  replaced?: boolean;
  previousFloorId?: string;
}

interface RatingDialSectionProps {
  now: Date;
  myVotes: RatingRecordMap;
  syncState: RatingsSyncState;
  syncError?: string;
  isSaving: boolean;
  demoMode: boolean;
  onToggleDemo: () => void;
  onRetryAuth?: () => void;
  preferredMealId: MealId | null;
  rateRequestKey: number;
  preferredFloorId: string;
  onSubmitVote: (draft: RatingDraft) => Promise<SubmitVoteResult>;
  onJumpToVerdict: (floorId: string) => void;
  reducedMotion: boolean;
}

/**
 * Connected Sections A & B:
 *  A) Kitchen-scale analog Rating Dial: pick floor, started meal from this week (Asia/Kolkata), and 1–5.
 *  B) On submit: thali is rubber-stamped "RATED" and a serrated paper slip displays floor, date, meal, and score.
 */
export function RatingDialSection({
  now,
  myVotes,
  syncState,
  syncError,
  isSaving,
  demoMode,
  onToggleDemo,
  onRetryAuth,
  preferredMealId,
  rateRequestKey,
  preferredFloorId,
  onSubmitVote,
  onJumpToVerdict,
  reducedMotion,
}: RatingDialSectionProps) {
  const weekSlots = useMemo(() => getWeekMealSlots(now), [now]);
  const days = useMemo(() => {
    const map = new Map<string, { dateIso: string; dayLabel: string; shortDate: string; hasStarted: boolean }>();
    for (const slot of weekSlots) {
      const existing = map.get(slot.dateIso);
      if (!existing) {
        map.set(slot.dateIso, {
          dateIso: slot.dateIso,
          dayLabel: slot.dayLabel,
          shortDate: slot.shortDate,
          hasStarted: slot.started,
        });
      } else if (slot.started) {
        existing.hasStarted = true;
      }
    }
    return Array.from(map.values());
  }, [weekSlots]);

  const initialSlot = useMemo(
    () => getLatestStartedSlotToday(now) ?? getLatestStartedSlot(now) ?? weekSlots[0],
    [weekSlots, now],
  );

  const [selectedFloorId, setSelectedFloorId] = useState<string>(preferredFloorId || FLOORS[1].id);
  const [selectedDateIso, setSelectedDateIso] = useState<string>(initialSlot.dateIso);
  const [selectedMealId, setSelectedMealId] = useState<MealId>(initialSlot.mealId);
  const [score, setScore] = useState<number | null>(null);
  const [formError, setFormError] = useState<string>('');
  const [confirmation, setConfirmation] = useState<StampedConfirmation | null>(null);

  const needleRef = useRef<SVGGElement>(null);
  const thaliPanRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const slipRef = useRef<HTMLDivElement>(null);

  // Keep selected date inside the current Asia/Kolkata week when week rolls over without reload
  useEffect(() => {
    if (!weekSlots.some((s) => s.dateIso === selectedDateIso)) {
      const fallback = getLatestStartedSlotToday(now) ?? getLatestStartedSlot(now) ?? weekSlots[0];
      if (fallback) {
        setSelectedDateIso(fallback.dateIso);
        setSelectedMealId(fallback.mealId);
      }
    }
  }, [weekSlots, selectedDateIso, now]);

  // Sync preferred floor when user clicks "Rate this floor" on Floor Verdict
  useEffect(() => {
    if (preferredFloorId && FLOORS.some((f) => f.id === preferredFloorId)) {
      setSelectedFloorId(preferredFloorId);
    }
  }, [preferredFloorId]);

  // Sync preferred meal ONLY when user explicitly clicked a meal/floor rate CTA
  useEffect(() => {
    if (rateRequestKey === 0 || !preferredMealId) return;
    const startedMatch = [...weekSlots]
      .reverse()
      .find((s) => s.started && s.mealId === preferredMealId);
    if (startedMatch) {
      setSelectedDateIso(startedMatch.dateIso);
      setSelectedMealId(startedMatch.mealId);
      setScore(null);
      setFormError('');
    }
  }, [rateRequestKey, preferredMealId, weekSlots]);

  const daySlots = useMemo(
    () => weekSlots.filter((s) => s.dateIso === selectedDateIso),
    [weekSlots, selectedDateIso],
  );

  const activeSlot = useMemo(
    () =>
      daySlots.find((s) => s.mealId === selectedMealId) ??
      daySlots.find((s) => s.started) ??
      daySlots[0],
    [daySlots, selectedMealId],
  );

  const hasAnyStartedThisWeek = useMemo(
    () => weekSlots.some((s) => s.started),
    [weekSlots],
  );

  const existingVote = useMemo(() => {
    if (!activeSlot) return null;
    return myVotes[makeVoteKey(activeSlot.dateIso, activeSlot.mealId)] ?? null;
  }, [myVotes, activeSlot]);

  const effectiveScore = score ?? existingVote?.score ?? null;

  const submitState = useMemo(
    () =>
      getRatingSubmitState({
        isSaving,
        syncState,
        hasAnyStartedThisWeek,
        activeSlotStarted: Boolean(activeSlot?.started),
        activeSlotMealId: activeSlot?.mealId ?? selectedMealId,
        effectiveScore,
        hasExistingVote: Boolean(existingVote),
      }),
    [
      isSaving,
      syncState,
      hasAnyStartedThisWeek,
      activeSlot,
      selectedMealId,
      effectiveScore,
      existingVote,
    ],
  );

  const selectedMealConfig = MEALS[activeSlot?.mealId ?? selectedMealId];
  const selectedFloor = FLOORS.find((f) => f.id === selectedFloorId) ?? FLOORS[0];

  // Swing the analog kitchen scale needle with overshoot
  useEffect(() => {
    if (!needleRef.current || confirmation) return;
    const angle = getRatingAngleDeg(effectiveScore ?? 0);
    if (reducedMotion) {
      gsap.set(needleRef.current, { rotation: angle, svgOrigin: '140 140' });
      return;
    }
    const tween = gsap.to(needleRef.current, {
      rotation: angle,
      svgOrigin: '140 140',
      duration: 0.68,
      ease: 'elastic.out(1, 0.42)',
    });
    return () => {
      tween.kill();
    };
  }, [effectiveScore, confirmation, reducedMotion]);

  // Slight thali pan bounce when score or meal changes
  useEffect(() => {
    if (!thaliPanRef.current || confirmation || reducedMotion) return;
    const tl = gsap.timeline();
    tl.fromTo(
      thaliPanRef.current,
      { y: -14, scaleY: 1.03, transformOrigin: 'center bottom' },
      { y: 0, scaleY: 0.96, duration: 0.16, ease: 'power3.in' },
    ).to(thaliPanRef.current, { scaleY: 1, duration: 0.24, ease: 'back.out(2.2)' });
    return () => {
      tl.kill();
    };
  }, [effectiveScore, selectedMealId, selectedDateIso, confirmation, reducedMotion]);

  // Heavy rubber stamp slam + slip reveal on Section B
  useEffect(() => {
    if (!confirmation || reducedMotion) return;
    const tl = gsap.timeline();
    if (stampRef.current) {
      tl.fromTo(
        stampRef.current,
        { scale: 2.35, opacity: 0, rotation: -18 },
        { scale: 1, opacity: 1, rotation: -9, duration: 0.3, ease: 'power4.in' },
      ).to(stampRef.current, { scale: 1.05, duration: 0.08, ease: 'power2.out' })
       .to(stampRef.current, { scale: 1, duration: 0.16, ease: 'power2.out' });
    }
    if (slipRef.current) {
      tl.fromTo(
        slipRef.current,
        { y: 50, opacity: 0, rotation: 3 },
        { y: 0, opacity: 1, rotation: 1.5, duration: 0.42, ease: 'back.out(1.4)' },
        0.1,
      );
    }
    return () => {
      tl.kill();
    };
  }, [confirmation, reducedMotion]);

  const handleSelectDay = (dateIso: string) => {
    setSelectedDateIso(dateIso);
    const slotsForDay = weekSlots.filter((s) => s.dateIso === dateIso && s.started);
    if (slotsForDay.length > 0 && !slotsForDay.some((s) => s.mealId === selectedMealId)) {
      setSelectedMealId(slotsForDay[slotsForDay.length - 1].mealId);
    }
    setScore(null);
    setFormError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitState.disabled) {
      return;
    }

    if (effectiveScore === null) {
      setFormError('Pick a score from 1 to 5.');
      return;
    }

    const draft: RatingDraft = {
      dateIso: activeSlot.dateIso,
      mealId: activeSlot.mealId,
      floorId: selectedFloorId,
      score: effectiveScore,
    };
    const check = validateRatingDraft(draft, now);
    if (!check.ok) {
      setFormError(check.error ?? 'Check your rating details.');
      return;
    }

    setFormError('');
    const res = await onSubmitVote(draft);
    if (!res.ok || !res.record) {
      setFormError(res.error ?? 'Could not save rating. Please try again.');
      return;
    }

    const prevFloorLabel = res.previousFloorId
      ? FLOORS.find((f) => f.id === res.previousFloorId)?.label
      : undefined;

    setConfirmation({
      record: res.record,
      replaced: Boolean(res.replaced),
      previousFloorLabel: prevFloorLabel,
    });
  };

  const sectionBg = confirmation ? '#BF2413' : RATING_WALL_COLOR;
  const sectionHighlight = confirmation ? '#DE3B24' : '#1D9464';
  const sectionDeep = confirmation ? '#84140A' : '#09432B';

  return (
    <section
      id="rate"
      data-testid="rating-section"
      aria-labelledby="rating-section-title"
      className="relative min-h-[100dvh] w-full flex flex-col justify-center overflow-hidden wall-transition pt-[calc(5rem+env(safe-area-inset-top))] pb-[max(5rem,env(safe-area-inset-bottom))] md:py-24 pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:px-8 md:px-12"
      style={{ backgroundColor: sectionBg, color: CREAM }}
    >
      {/* Atmosphere layers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-68"
          style={{
            background: `radial-gradient(ellipse 68% 60% at 50% 42%, ${sectionHighlight} 0%, transparent 72%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-58"
          style={{
            background: `radial-gradient(ellipse 95% 88% at 50% 45%, transparent 44%, ${sectionDeep} 100%)`,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[34%]"
          style={{
            background: `linear-gradient(180deg, transparent 0%, rgba(255,238,200,0.1) 30%, ${sectionDeep} 100%)`,
            opacity: 0.72,
          }}
        />
        <div className="wall-grain absolute inset-0 opacity-[0.65]" />
      </div>

      {/* Top row: Demo data toggle + SAMPLE marker */}
      <div className="relative z-20 max-w-[1280px] w-full mx-auto flex flex-wrap items-center justify-between gap-3 mb-6 md:mb-8">
        <p className="text-[13px] font-semibold text-[#FBE7C2]/95 max-w-[48ch]">
          {RATING_DISCLAIMER}
        </p>

        <div className="flex items-center gap-3 shrink-0">
          {demoMode && (
            <span className="px-2.5 py-1 bg-[#E39A0B] text-[#4A0F12] text-xs md:text-[13px] font-bold tracking-[0.06em] uppercase">
              SAMPLE DATA
            </span>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={demoMode}
            onClick={onToggleDemo}
            className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 bg-[#FBE7C2] text-[#4A0F12] text-xs md:text-[13px] font-bold tracking-[0.02em] shadow-[0_3px_0_#32090B] hover:bg-[#FFF2D8] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2]"
          >
            <span>Demo data</span>
            <span
              className={`relative inline-flex w-9 h-5 items-center transition-colors ${
                demoMode ? 'bg-[#BF2413]' : 'bg-[#4A0F12]/25'
              }`}
              aria-hidden="true"
            >
              <span
                className={`inline-block w-3.5 h-3.5 bg-[#FBE7C2] transition-transform ${
                  demoMode ? 'translate-x-[18px]' : 'translate-x-[3px]'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* SECTION B: Stamped "RATED" thali + serrated cream paper slip */}
      {confirmation ? (
        <div
          data-testid="rated-confirmation"
          className="relative z-20 max-w-[1160px] w-full mx-auto grid grid-cols-1 md:grid-cols-[1.08fr_0.92fr] items-center gap-10 md:gap-12"
        >
          {/* Left: Rated steel thali slammed with ink rubber stamp */}
          <div className="relative flex flex-col items-center justify-center min-h-[260px] sm:min-h-[340px]">
            <div className="relative w-full max-w-[490px]">
              {/* Ground shadow seated beneath the steel plate rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 bottom-[11%] w-[78%] h-[34px]"
                style={{
                  transform: 'translateX(-48%)',
                  background:
                    'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(20,4,3,0.58) 0%, rgba(20,4,3,0.22) 52%, transparent 88%)',
                }}
              />
              <img
                src={MEALS[confirmation.record.mealId].heroStampSrc}
                alt={MEALS[confirmation.record.mealId].heroStampAlt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="block w-full h-auto"
                style={{
                  clipPath:
                    'polygon(0% 0%, 100% 0%, 100% 82.6%, 86.2% 82.6%, 86.2% 100%, 0% 100%)',
                }}
              />

              {/* Circular serrated rubber stamp "RATED" */}
              <div
                ref={stampRef}
                className="absolute top-[14%] right-[8%] sm:right-[10%] flex items-center justify-center w-[124px] h-[124px] sm:w-[152px] sm:h-[152px] rounded-full bg-[#360A0D] text-[#FBE7C2] border-[4px] border-dashed border-[#FBE7C2]/80 shadow-[0_10px_24px_rgba(20,4,3,0.45)] -rotate-[9deg] select-none"
                aria-label="Stamped RATED"
              >
                <div className="flex flex-col items-center justify-center w-[98px] h-[98px] sm:w-[122px] sm:h-[122px] rounded-full border-2 border-[#FBE7C2]/70 px-2 text-center">
                  <span className="text-[12px] md:text-[13px] font-bold uppercase tracking-[0.08em] text-[#FBE7C2]/90">
                    {formatShortIstDate(confirmation.record.dateIso)}
                  </span>
                  <span className="font-display text-[28px] sm:text-[35px] leading-none tracking-[0.04em] text-[#FBE7C2]">
                    RATED
                  </span>
                  <span className="text-[12px] md:text-[13px] font-bold uppercase tracking-[0.06em] text-[#FBE7C2]/90 mt-0.5">
                    {MEALS[confirmation.record.mealId].label}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Tilted serrated paper receipt slip */}
          <div ref={slipRef} className="paper-slip-shadow w-full max-w-[420px] mx-auto md:mx-0">
            <div className="ticket-zigzag-wide ticket-paper-texture bg-[#FBE7C2] text-[#4A0F12] px-7 sm:px-9 pt-7 pb-11">
              <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#4A0F12]">
                <BrandMark color="#360A0D" />
                <div className="text-right">
                  <div className="text-xs md:text-[13px] font-bold uppercase tracking-[0.06em] text-[#4A0F12]/80">
                    Mess Slip
                  </div>
                  <div className="font-bold text-sm tabular-nums">
                    {formatShortIstDate(confirmation.record.dateIso)}
                  </div>
                </div>
              </div>

              <h2
                id="rating-section-title"
                className="font-display text-4xl sm:text-[2.9rem] leading-[0.94] mt-5 mb-5 text-[#360A0D]"
              >
                All stamped.
              </h2>

              <dl className="divide-y divide-[#4A0F12]/15 text-[15px]">
                <div className="flex items-center justify-between py-2.5 gap-3">
                  <dt className="flex items-center gap-2 font-semibold text-[#4A0F12]/75">
                    <Check className="w-4 h-4 text-[#BF2413]" aria-hidden="true" />
                    Floor
                  </dt>
                  <dd className="font-bold text-[#360A0D]">
                    {FLOORS.find((f) => f.id === confirmation.record.floorId)?.label}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5 gap-3">
                  <dt className="flex items-center gap-2 font-semibold text-[#4A0F12]/75">
                    <Check className="w-4 h-4 text-[#BF2413]" aria-hidden="true" />
                    Date (IST)
                  </dt>
                  <dd className="font-bold tabular-nums text-[#360A0D]">
                    {confirmation.record.dateIso}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5 gap-3">
                  <dt className="flex items-center gap-2 font-semibold text-[#4A0F12]/75">
                    <Check className="w-4 h-4 text-[#BF2413]" aria-hidden="true" />
                    Meal
                  </dt>
                  <dd className="font-bold text-[#360A0D]">
                    {MEALS[confirmation.record.mealId].label}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3 gap-3">
                  <dt className="font-semibold text-[#4A0F12]/75">Score</dt>
                  <dd className="font-display text-4xl leading-none tabular-nums text-[#360A0D]">
                    {confirmation.record.score} / 5
                  </dd>
                </div>
              </dl>

              {confirmation.replaced && (
                <p className="mt-3 text-xs md:text-[13px] font-bold text-[#8A1B10]">
                  Replaced your earlier vote for this meal
                  {confirmation.previousFloorLabel
                    ? ` (previously on ${confirmation.previousFloorLabel})`
                    : ''}
                  .
                </p>
              )}

              <p className="mt-4 pt-3 border-t border-[#4A0F12]/15 text-[13px] font-semibold leading-relaxed text-[#4A0F12]/90">
                {RATING_DISCLAIMER}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmation(null);
                    setScore(null);
                    setFormError('');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#BF2413] text-[#FBE7C2] font-bold text-sm shadow-[0_4px_0_#32090B] hover:bg-[#A31B0E] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Rate another
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToVerdict(confirmation.record.floorId)}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-bold text-[#4A0F12] underline underline-offset-4 hover:opacity-75 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
                >
                  See floor verdict
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* SECTION A: Analog kitchen-scale Rating Dial */
        <form
          onSubmit={handleSubmit}
          className="relative z-20 max-w-[1280px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_1.05fr_0.9fr] items-center gap-8 lg:gap-6"
          noValidate
        >
          {/* Left column: Floor & started-meal-this-week pickers */}
          <div className="space-y-5">
            <div>
              <h2
                id="rating-section-title"
                className="font-display text-[clamp(2.6rem,4.6vw,4.1rem)] leading-[0.9] text-[#FBE7C2]"
              >
                Weigh the meal.
              </h2>
              <p className="mt-2 text-[15px] text-[#FBE7C2]/88 max-w-[36ch]">
                Pick your floor and a meal from this week that has already started.
              </p>
            </div>

            {syncState === 'loading' && (
              <p
                role="status"
                className="p-3 bg-[#0C4E33] border border-[#FBE7C2]/30 text-[#FBE7C2] text-xs md:text-[13px] font-semibold"
              >
                Loading live shared ratings ({RATINGS_WINDOW_LABEL.toLowerCase()})…
              </p>
            )}

            {syncState === 'offline' && (
              <p
                role="alert"
                className="p-3 bg-[#BF2413] text-[#FBE7C2] text-xs md:text-[13px] font-bold shadow-[0_3px_0_#32090B]"
              >
                {syncError ?? 'You are offline. Rating submission is paused until you reconnect.'}
              </p>
            )}

            {syncState === 'error' && (
              <div
                role="alert"
                className="p-3 bg-[#BF2413] text-[#FBE7C2] text-xs md:text-[13px] font-bold shadow-[0_3px_0_#32090B] flex items-center justify-between gap-3"
              >
                <span>{syncError ?? 'Could not reach shared ratings right now.'}</span>
                {onRetryAuth && (
                  <button
                    type="button"
                    onClick={onRetryAuth}
                    className="px-2.5 py-1 bg-[#FBE7C2] text-[#4A0F12] text-xs md:text-[13px] font-bold uppercase tracking-[0.04em] hover:bg-[#FFF2D8] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2]"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Floor picker */}
            <fieldset>
              <legend className="text-xs md:text-[13px] font-bold uppercase tracking-[0.06em] text-[#FBE7C2]/90 mb-2">
                Your floor — {selectedFloor.label}
              </legend>
              <div className="grid grid-cols-5 gap-2">
                {FLOORS.map((floor) => {
                  const active = floor.id === selectedFloorId;
                  return (
                    <button
                      key={floor.id}
                      type="button"
                      onClick={() => setSelectedFloorId(floor.id)}
                      aria-label={floor.label}
                      className={`min-h-[44px] py-2.5 text-sm font-display tracking-[0.03em] transition-transform active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2] ${
                        active
                          ? 'bg-[#FBE7C2] text-[#4A0F12] shadow-[0_4px_0_#32090B]'
                          : 'bg-[#0C4E33] text-[#FBE7C2] hover:bg-[#0F5E3E]'
                      }`}
                    >
                      {floor.shortLabel}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Day selector (this week in Asia/Kolkata) */}
            <fieldset>
              <legend className="text-xs md:text-[13px] font-bold uppercase tracking-[0.06em] text-[#FBE7C2]/90 mb-2">
                This week (Asia/Kolkata)
              </legend>
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                {days.map((day) => {
                  const active = day.dateIso === selectedDateIso;
                  return (
                    <button
                      key={day.dateIso}
                      type="button"
                      disabled={!day.hasStarted}
                      onClick={() => handleSelectDay(day.dateIso)}
                      aria-label={`${day.dayLabel} ${day.shortDate}${day.hasStarted ? '' : ' (upcoming)'}`}
                      className={`py-2 text-center text-xs md:text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2] ${
                        !day.hasStarted
                          ? 'bg-[#093A26]/60 text-[#FBE7C2]/65 cursor-not-allowed'
                          : active
                            ? 'bg-[#FBE7C2] text-[#4A0F12] shadow-[0_3px_0_#32090B]'
                            : 'bg-[#0C4E33] text-[#FBE7C2] hover:bg-[#0F5E3E]'
                      }`}
                    >
                      <span className="block leading-tight">{day.dayLabel}</span>
                      <span className="block text-[12px] md:text-[13px] opacity-85 leading-tight mt-0.5">
                        {day.shortDate.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Meal selector for selected day */}
            <fieldset>
              <legend className="text-xs md:text-[13px] font-bold uppercase tracking-[0.06em] text-[#FBE7C2]/90 mb-2">
                Meal on {formatShortIstDate(selectedDateIso)}
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {daySlots.map((slot) => {
                  const active = slot.mealId === activeSlot.mealId;
                  const alreadyVoted = Boolean(myVotes[makeVoteKey(slot.dateIso, slot.mealId)]);
                  return (
                    <button
                      key={`${slot.dateIso}-${slot.mealId}`}
                      type="button"
                      disabled={!slot.started}
                      onClick={() => {
                        setSelectedMealId(slot.mealId);
                        setScore(null);
                        setFormError('');
                      }}
                      className={`relative py-2.5 px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2] ${
                        !slot.started
                          ? 'bg-[#093A26]/60 text-[#FBE7C2]/65 cursor-not-allowed'
                          : active
                            ? 'bg-[#FBE7C2] text-[#4A0F12] shadow-[0_4px_0_#32090B]'
                            : 'bg-[#0C4E33] text-[#FBE7C2] hover:bg-[#0F5E3E]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-1 text-xs md:text-[13px] font-bold">
                        <span>{slot.mealLabel}</span>
                        {!slot.started && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                      </span>
                      <span className="block text-[12px] md:text-[13px] opacity-85 mt-0.5">
                        {!slot.started
                          ? slot.startTextIst
                          : alreadyVoted
                            ? 'Rated'
                            : 'Started'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {existingVote && (
              <p className="text-xs md:text-[13px] font-semibold text-[#FFE0A3]">
                You already rated {activeSlot.mealLabel} on {formatShortIstDate(activeSlot.dateIso)}{' '}
                ({existingVote.score}/5 on{' '}
                {FLOORS.find((f) => f.id === existingVote.floorId)?.label}). Submitting replaces
                that vote — one vote per date &amp; meal.
              </p>
            )}
          </div>

          {/* Center column: Large analog kitchen scale + steel thali resting on the pan */}
          <div className="relative flex flex-col items-center justify-end pt-4 lg:pt-8 select-none">
            {/* Steel thali resting flush on the weighing pan */}
            <div
              ref={thaliPanRef}
              className="relative z-20 w-[72%] max-w-[310px] -mb-[44px] sm:-mb-[52px]"
            >
              <img
                src={selectedMealConfig.heroStampSrc}
                alt={selectedMealConfig.heroStampAlt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="block w-full h-auto"
                style={{
                  clipPath:
                    'polygon(0% 0%, 100% 0%, 100% 82.6%, 86.2% 82.6%, 86.2% 100%, 0% 100%)',
                }}
              />
            </div>

            {/* Brushed steel pan lip + red enamel analog kitchen scale */}
            <div className="relative z-10 w-[86%] max-w-[360px] flex flex-col items-center">
              {/* Wide steel weighing pan with tight contact shadow */}
              <div
                aria-hidden="true"
                className="relative w-[106%] h-[20px] rounded-[50%] -mb-[3px]"
                style={{
                  background:
                    'linear-gradient(180deg, #E8ECEE 0%, #B3BAC0 55%, #5C6268 100%)',
                  boxShadow: '0 6px 12px rgba(10, 26, 18, 0.38)',
                }}
              >
                <div
                  className="absolute left-1/2 top-[2px] w-[62%] h-[10px] rounded-[50%] -translate-x-1/2"
                  style={{
                    background:
                      'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(16,20,24,0.48) 0%, transparent 85%)',
                  }}
                />
              </div>
              {/* Steel stem */}
              <div
                aria-hidden="true"
                className="w-[46px] h-[12px]"
                style={{
                  background:
                    'linear-gradient(90deg, #5A6066 0%, #D9DFE3 45%, #8F969C 75%, #464B50 100%)',
                }}
              />

              {/* Red enamel kitchen scale body with crisp cream analog dial */}
              <svg
                viewBox="0 0 280 250"
                className="w-full h-auto max-w-[300px] overflow-visible"
                role="img"
                aria-label={
                  effectiveScore === null
                    ? 'Analog scale needle resting at 0, no score selected'
                    : `Analog scale needle pointing to ${effectiveScore} out of 5`
                }
              >
                {/* Ground shadow */}
                <ellipse cx="140" cy="240" rx="124" ry="11" fill="rgba(7, 26, 18, 0.48)" />
                {/* Red enamel trapezoid housing */}
                <path
                  d="M48 16 H232 L252 222 Q254 236 238 236 H42 Q26 236 28 222 Z"
                  fill="#BF2413"
                />
                {/* Side highlights for sculpted metal depth */}
                <path d="M48 16 H72 L52 236 H42 Q26 236 28 222 Z" fill="rgba(255, 224, 195, 0.16)" />
                <path d="M210 16 H232 L252 222 Q254 236 238 236 H226 Z" fill="rgba(38, 6, 4, 0.25)" />
                {/* Top ridge highlight */}
                <rect x="46" y="14" width="188" height="10" rx="5" fill="#DE3B24" />
                {/* Base lip */}
                <rect x="20" y="220" width="240" height="18" rx="6" fill="#9E1A0D" />

                {/* Chrome bezel around dial */}
                <circle cx="140" cy="140" r="88" fill="#4E5459" />
                <circle cx="140" cy="140" r="83" fill="#DDE2E6" />
                <circle cx="140" cy="140" r="76" fill="#FBE7C2" />

                {/* Subtle inner dial ring */}
                <circle cx="140" cy="140" r="66" fill="none" stroke="#4A0F12" strokeWidth="1.5" opacity="0.25" />

                {/* Tick marks across 0..5 arc (-112deg to +112deg) */}
                {Array.from({ length: 26 }, (_, i) => {
                  const deg = -112 + (i / 25) * 224;
                  const isMajor = i % 5 === 0;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const rOuter = 71;
                  const rInner = isMajor ? 58 : 65;
                  return (
                    <line
                      key={i}
                      x1={140 + Math.cos(rad) * rInner}
                      y1={140 + Math.sin(rad) * rInner}
                      x2={140 + Math.cos(rad) * rOuter}
                      y2={140 + Math.sin(rad) * rOuter}
                      stroke="#4A0F12"
                      strokeWidth={isMajor ? 3.2 : 1.4}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Dial numerals 0..5 */}
                {[0, 1, 2, 3, 4, 5].map((num) => {
                  const deg = getRatingAngleDeg(num);
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const x = 140 + Math.cos(rad) * 44;
                  const y = 140 + Math.sin(rad) * 44 + 6;
                  return (
                    <text
                      key={num}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      fill="#4A0F12"
                      fontFamily="Lilita One, sans-serif"
                      fontSize="18"
                    >
                      {num}
                    </text>
                  );
                })}

                {/* Center THALI stamp inside dial */}
                <text
                  x="140"
                  y="178"
                  textAnchor="middle"
                  fill="#BF2413"
                  fontFamily="Lilita One, sans-serif"
                  fontSize="13"
                  letterSpacing="1"
                >
                  THALI
                </text>

                {/* Overshooting analog crimson needle (tapered to keep numerals unobstructed) */}
                <g ref={needleRef}>
                  <path
                    d="M136.5 146 L140 84 L143.5 146 Z"
                    fill="#BF2413"
                  />
                  <line x1="140" y1="84" x2="140" y2="71" stroke="#BF2413" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
                  <circle cx="140" cy="140" r="9" fill="#4A0F12" />
                  <circle cx="140" cy="140" r="4" fill="#FBE7C2" />
                </g>
              </svg>
            </div>
          </div>

          {/* Right column: Big score readout, 1-5 picker, submit */}
          <div className="space-y-4">
            <div>
              <div className="font-display text-[clamp(3.6rem,6vw,5rem)] leading-[0.85] tabular-nums text-[#FBE7C2]">
                {effectiveScore ?? '–'} / 5
              </div>
              <p className="mt-2 text-[14.5px] font-medium text-[#FBE7C2]/90">
                <strong className="font-bold text-[#FBE7C2]">
                  {activeSlot.mealLabel} ({activeSlot.shortDate}).
                </strong>{' '}
                {activeSlot.dishes.slice(0, 3).join(', ')}.
              </p>
            </div>

            {/* 1..5 tactile rating buttons */}
            <fieldset>
              <legend className="text-xs md:text-[13px] font-bold uppercase tracking-[0.06em] text-[#FBE7C2]/90 mb-2">
                Score
              </legend>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value === effectiveScore;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setScore(value);
                        setFormError('');
                      }}
                      aria-label={`Score ${value} out of 5`}
                      className={`py-3 font-display text-2xl leading-none transition-transform active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2] ${
                        active
                          ? 'bg-[#FBE7C2] text-[#4A0F12] shadow-[0_4px_0_#32090B]'
                          : 'bg-[#0C4E33] text-[#FBE7C2] hover:bg-[#0F5E3E]'
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {formError && (
              <p
                role="alert"
                className="p-3 bg-[#BF2413] text-[#FBE7C2] text-xs md:text-[13px] font-bold shadow-[0_3px_0_#32090B]"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitState.disabled}
              className="thali-cta-btn w-full py-4 px-7 rounded-[8px] font-display text-2xl tracking-[0.02em] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7C2]"
            >
              {submitState.label}
            </button>

            <p className="text-xs md:text-[13px] text-[#FBE7C2]/88">
              Minimum {MIN_RATINGS} ratings needed before any score or floor average appears.
            </p>
          </div>
        </form>
      )}
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Star, X } from 'lucide-react';
import {
  CREAM,
  FLOORS,
  MEAL_ORDER,
  MEALS,
  RATING_WALL_COLOR,
  type MealId,
} from '../data/menu';
import { validateRatingDraft, type RatingDraft } from '../utils/ratings';

interface RatingDrawerProps {
  open: boolean;
  initialMealId: MealId;
  onClose: () => void;
  onSubmit: (draft: RatingDraft) => void;
}

/**
 * Full-bleed banana-leaf green (#12704A) rating sheet matching THALI's wall aesthetic.
 * Students pick meal, floor, 1-5 stars, and an optional short note.
 */
export function RatingDrawer({
  open,
  initialMealId,
  onClose,
  onSubmit,
}: RatingDrawerProps) {
  const [mealId, setMealId] = useState<MealId>(initialMealId);
  const [floorId, setFloorId] = useState<string>(FLOORS[1].id);
  const [score, setScore] = useState<number>(4);
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      setMealId(initialMealId);
      setScore(4);
      setNote('');
      setError('');
      setSubmitted(false);
      window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    }
  }, [open, initialMealId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const draft: RatingDraft = { mealId, floorId, score, note };
    const result = validateRatingDraft(draft);
    if (!result.ok) {
      setError(result.error ?? 'Check your rating details.');
      return;
    }
    setError('');
    onSubmit(draft);
    setSubmitted(true);
    window.setTimeout(() => {
      onClose();
    }, 850);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-sheet-title"
    >
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-[#1B0706]/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Banana-leaf green rating wall card */}
      <div
        className="relative z-10 w-full max-w-[540px] rounded-none shadow-[0_24px_60px_rgba(8,24,16,0.48)] overflow-hidden"
        style={{ backgroundColor: RATING_WALL_COLOR, color: CREAM }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(ellipse 75% 65% at 50% 25%, #1D9464 0%, transparent 72%)',
          }}
          aria-hidden="true"
        />
        <div className="wall-grain pointer-events-none absolute inset-0 opacity-[0.45]" aria-hidden="true" />

        <div className="relative p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#FBE7C2]/80 mb-1">
                Hostel Floor Poll
              </p>
              <h2
                id="rate-sheet-title"
                className="font-display text-4xl sm:text-5xl leading-[0.95] text-[#FBE7C2]"
              >
                Rate this meal
              </h2>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close rating sheet"
              className="flex items-center justify-center w-10 h-10 bg-[#FBE7C2] text-[#4A0F12] shadow-[0_3px_0_#32090B] hover:bg-[#FFF2D8] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#FBE7C2] focus-visible:outline-offset-2"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {submitted ? (
            <div className="py-10 text-center" role="status" aria-live="polite">
              <p className="font-display text-4xl text-[#FBE7C2] mb-2">Counted!</p>
              <p className="text-[15px] text-[#FBE7C2]/90">
                Your {score}/5 rating for {MEALS[mealId].label} is now part of the floor average.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Meal selector */}
              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.05em] text-[#FBE7C2]/85 mb-2">
                  Meal
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {MEAL_ORDER.map((id) => {
                    const active = id === mealId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMealId(id)}
                        className={`py-2.5 px-3 text-sm font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FBE7C2] ${
                          active
                            ? 'bg-[#FBE7C2] text-[#4A0F12] shadow-[0_3px_0_#32090B]'
                            : 'bg-[#0C4E33] text-[#FBE7C2] hover:bg-[#0F5D3D]'
                        }`}
                      >
                        {MEALS[id].label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Hostel floor selector */}
              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.05em] text-[#FBE7C2]/85 mb-2">
                  Your Floor
                </legend>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {FLOORS.map((floor) => {
                    const active = floor.id === floorId;
                    return (
                      <button
                        key={floor.id}
                        type="button"
                        onClick={() => setFloorId(floor.id)}
                        aria-label={floor.label}
                        className={`py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#FBE7C2] ${
                          active
                            ? 'bg-[#FBE7C2] text-[#4A0F12] shadow-[0_3px_0_#32090B]'
                            : 'bg-[#0C4E33] text-[#FBE7C2] hover:bg-[#0F5D3D]'
                        }`}
                      >
                        {floor.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Star rating */}
              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.05em] text-[#FBE7C2]/85 mb-2">
                  Rating ({score} of 5)
                </legend>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const filled = value <= score;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setScore(value)}
                        aria-label={`Rate ${value} out of 5`}
                        className={`flex items-center justify-center w-12 h-12 transition-transform active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#FBE7C2] ${
                          filled
                            ? 'bg-[#FBE7C2] text-[#4A0F12] shadow-[0_3px_0_#32090B]'
                            : 'bg-[#0C4E33] text-[#FBE7C2]/65 hover:bg-[#0F5D3D]'
                        }`}
                      >
                        <Star
                          className={`w-6 h-6 ${filled ? 'fill-[#BF2413] text-[#BF2413]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Short note */}
              <div>
                <label
                  htmlFor="rating-note"
                  className="block text-xs font-semibold uppercase tracking-[0.05em] text-[#FBE7C2]/85 mb-2"
                >
                  Short note (optional)
                </label>
                <input
                  id="rating-note"
                  type="text"
                  maxLength={140}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Crisp dosa, cold chaas, salty sabzi..."
                  className="w-full px-3.5 py-3 text-[15px] bg-[#0B4A30] text-[#FBE7C2] placeholder:text-[#FBE7C2]/50 border border-[#FBE7C2]/30 focus:outline-none focus:border-[#FBE7C2]"
                />
              </div>

              {error ? (
                <p className="text-sm font-semibold text-[#FFE0A3]" role="alert">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                className="thali-cta-btn w-full py-3.5 px-6 font-display text-xl tracking-[0.02em]"
              >
                Submit rating
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

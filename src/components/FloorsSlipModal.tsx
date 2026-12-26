import { useEffect, useRef, useState } from 'react';
import { Star, X } from 'lucide-react';
import { MEAL_ORDER, MEALS, type MealId, type RatingEntry } from '../data/menu';
import { computeFloorBreakdown, formatRatingScore } from '../utils/ratings';

interface FloorsSlipModalProps {
  open: boolean;
  activeMealId: MealId;
  ratings: RatingEntry[];
  onClose: () => void;
  onOpenRate: (mealId: MealId) => void;
}

/**
 * Paper-slip breakdown showing how every hostel floor rated each meal.
 */
export function FloorsSlipModal({
  open,
  activeMealId,
  ratings,
  onClose,
  onOpenRate,
}: FloorsSlipModalProps) {
  const [filterMeal, setFilterMeal] = useState<MealId | 'all'>(activeMealId);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      setFilterMeal(activeMealId);
      window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    }
  }, [open, activeMealId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const breakdown = computeFloorBreakdown(ratings, filterMeal);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="floors-slip-title"
    >
      <div
        className="fixed inset-0 bg-[#1B0706]/60"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[600px] max-h-[86vh] flex flex-col bg-[#FBE7C2] text-[#4A0F12] shadow-[0_24px_60px_rgba(22,6,4,0.45)] ticket-paper-texture">
        <div className="flex items-start justify-between gap-4 p-5 sm:p-7 border-b border-[#4A0F12]/15">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4A0F12]/70 mb-1">
              Hostel Standings
            </p>
            <h2
              id="floors-slip-title"
              className="font-display text-3xl sm:text-4xl leading-none text-[#4A0F12]"
            >
              Floor Ratings
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close floor ratings"
            className="flex items-center justify-center w-10 h-10 bg-[#4A0F12] text-[#FBE7C2] hover:bg-[#6B171B] transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 sm:px-7 pt-4 flex items-center gap-1.5 flex-wrap">
          {(['all', ...MEAL_ORDER] as const).map((key) => {
            const active = filterMeal === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilterMeal(key)}
                className={`px-3.5 py-2 text-xs font-bold uppercase tracking-[0.04em] transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#BF2413] text-[#FBE7C2]'
                    : 'bg-[#4A0F12]/8 text-[#4A0F12] hover:bg-[#4A0F12]/16'
                }`}
              >
                {key === 'all' ? 'All Meals' : MEALS[key].label}
              </button>
            );
          })}
        </div>

        <div className="overflow-y-auto p-5 sm:p-7 space-y-3">
          {breakdown.map((row) => (
            <div
              key={row.floor.id}
              className="flex items-center justify-between gap-4 py-3 border-b border-[#4A0F12]/12 last:border-b-0"
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl leading-none text-[#4A0F12]">
                    {row.floor.label}
                  </span>
                  <span className="text-xs font-medium text-[#4A0F12]/65">
                    {row.floor.wing} · {row.count} {row.count === 1 ? 'vote' : 'votes'}
                  </span>
                </div>
                {row.latestNote ? (
                  <p className="text-sm text-[#4A0F12]/85 mt-1 truncate">
                    “{row.latestNote}”
                  </p>
                ) : (
                  <p className="text-sm text-[#4A0F12]/55 mt-1">No note yet</p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                <Star className="w-4 h-4 fill-[#BF2413] text-[#BF2413]" aria-hidden="true" />
                <span className="font-display text-2xl leading-none">
                  {formatRatingScore(row.average)}
                </span>
              </div>
            </div>
          ))}

          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRate(filterMeal === 'all' ? activeMealId : filterMeal);
              }}
              className="w-full py-3 px-5 bg-[#4A0F12] text-[#FBE7C2] font-display text-lg tracking-[0.02em] hover:bg-[#6B171B] transition-colors"
            >
              Add your floor’s rating
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

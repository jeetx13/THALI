import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { WEEKLY_MENU, type MealId } from '../data/menu';

interface MenuSlipModalProps {
  open: boolean;
  activeMealId: MealId;
  onClose: () => void;
  onSelectMeal: (mealId: MealId) => void;
}

/**
 * Paper-slip weekly mess menu modal reading strictly from src/data/menu.ts.
 */
export function MenuSlipModal({
  open,
  activeMealId,
  onClose,
  onSelectMeal,
}: MenuSlipModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-slip-title"
    >
      <div
        className="fixed inset-0 bg-[#1B0706]/60"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[780px] max-h-[86vh] flex flex-col bg-[#FBE7C2] text-[#4A0F12] shadow-[0_24px_60px_rgba(22,6,4,0.45)] ticket-paper-texture">
        <div className="flex items-start justify-between gap-4 p-5 sm:p-7 border-b border-[#4A0F12]/15">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4A0F12]/70 mb-1">
              This Week
            </p>
            <h2
              id="menu-slip-title"
              className="font-display text-3xl sm:text-4xl leading-none text-[#4A0F12]"
            >
              Mess Menu
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close weekly menu"
            className="flex items-center justify-center w-10 h-10 bg-[#4A0F12] text-[#FBE7C2] hover:bg-[#6B171B] transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-7">
          <div className="hidden sm:grid grid-cols-[96px_1fr_1fr_1fr] gap-4 pb-3 border-b border-[#4A0F12]/20 text-xs font-bold uppercase tracking-[0.05em] text-[#4A0F12]/75">
            <span>Day</span>
            <button
              type="button"
              onClick={() => {
                onSelectMeal('breakfast');
                onClose();
              }}
              className={`text-left hover:underline ${activeMealId === 'breakfast' ? 'text-[#BF2413] underline' : ''}`}
            >
              Breakfast
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectMeal('lunch');
                onClose();
              }}
              className={`text-left hover:underline ${activeMealId === 'lunch' ? 'text-[#BF2413] underline' : ''}`}
            >
              Lunch
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectMeal('dinner');
                onClose();
              }}
              className={`text-left hover:underline ${activeMealId === 'dinner' ? 'text-[#BF2413] underline' : ''}`}
            >
              Dinner
            </button>
          </div>

          <div className="divide-y divide-[#4A0F12]/12">
            {WEEKLY_MENU.map((entry) => (
              <div
                key={entry.id}
                className="py-3.5 sm:grid sm:grid-cols-[96px_1fr_1fr_1fr] sm:gap-4 space-y-2 sm:space-y-0"
              >
                <div className="font-display text-xl text-[#4A0F12]">{entry.shortDay}</div>
                <div className="text-sm leading-snug">
                  <span className="sm:hidden font-bold text-[#4A0F12]/70 mr-1.5">Breakfast:</span>
                  {entry.breakfast.join(' · ')}
                </div>
                <div className="text-sm leading-snug">
                  <span className="sm:hidden font-bold text-[#4A0F12]/70 mr-1.5">Lunch:</span>
                  {entry.lunch.join(' · ')}
                </div>
                <div className="text-sm leading-snug">
                  <span className="sm:hidden font-bold text-[#4A0F12]/70 mr-1.5">Dinner:</span>
                  {entry.dinner.join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

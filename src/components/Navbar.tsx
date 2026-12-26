import { Star } from 'lucide-react';
import { MEAL_ORDER, MEALS, type MealId } from '../data/menu';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activeMealId: MealId;
  onSelectMeal: (mealId: MealId) => void;
  onOpenMenu: () => void;
  onOpenFloors: () => void;
  onOpenRate: () => void;
  onResetHome: () => void;
  hideLogo?: boolean;
}

/**
 * Top bar framed by a brushed steel rail with separate zig-zag hanging paper meal tokens.
 * Active meal token renders in bold red; "Rate" hangs on the right as a cream ticket.
 */
export function Navbar({
  activeMealId,
  onSelectMeal,
  onOpenMenu,
  onOpenFloors,
  onOpenRate,
  onResetHome,
  hideLogo = false,
}: NavbarProps) {
  const activeMeal = MEALS[activeMealId];
  const isLunch = activeMealId === 'lunch';
  const activeTicketBg = isLunch ? '#7D1209' : '#BF2413';

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      {/* Brushed steel hanging bar */}
      <div className="steel-rail h-[6px] w-full" aria-hidden="true" />

      <div className="relative flex items-start justify-between gap-2 sm:gap-4 px-3 sm:px-7">
        {/* Left: THALI brand mark */}
        <button
          type="button"
          onClick={onResetHome}
          data-nav-logo="true"
          aria-label="THALI home"
          className={`pointer-events-auto mt-2 sm:mt-3 focus-visible:outline-2 focus-visible:outline-offset-4 transition-opacity duration-300 shrink-0 ${
            hideLogo ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ outlineColor: activeMeal.uiColor }}
        >
          <BrandMark color={activeMeal.uiColor} />
        </button>

        {/* Center: Separate hanging paper meal tokens with serrated bottom edges */}
        <nav
          aria-label="Meal tokens"
          className="hidden md:flex items-start gap-[5px] pointer-events-auto"
        >
          {MEAL_ORDER.map((mealId, index) => {
            const meal = MEALS[mealId];
            const isActive = mealId === activeMealId;
            return (
              <button
                key={mealId}
                type="button"
                onClick={() => onSelectMeal(mealId)}
                aria-current={isActive ? 'page' : undefined}
                className={`ticket-zigzag ${index % 2 === 0 ? 'ticket-hang' : 'ticket-hang-alt'} focus-visible:outline-2 focus-visible:outline-offset-2`}
                style={{ outlineColor: '#FBE7C2' }}
              >
                <span
                  className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[52px] min-w-[106px] px-5 pb-[7px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap transition-colors duration-300"
                  style={{
                    backgroundColor: isActive ? activeTicketBg : '#FBE7C2',
                    color: isActive ? '#FBE7C2' : '#4A0F12',
                  }}
                >
                  {meal.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenMenu}
            className="ticket-zigzag ticket-hang-alt focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[52px] min-w-[96px] px-5 pb-[7px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap bg-[#FBE7C2] text-[#4A0F12] hover:bg-[#FFF2D8] transition-colors">
              Menu
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenFloors}
            className="ticket-zigzag ticket-hang focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[52px] min-w-[96px] px-5 pb-[7px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap bg-[#FBE7C2] text-[#4A0F12] hover:bg-[#FFF2D8] transition-colors">
              Floors
            </span>
          </button>
        </nav>

        {/* Compact mobile hanging paper tokens (Menu + Floors) */}
        <nav
          aria-label="Mobile menu links"
          className="flex md:hidden items-start gap-[4px] pointer-events-auto"
        >
          <button
            type="button"
            onClick={onOpenMenu}
            className="ticket-zigzag focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[42px] px-3.5 pb-[6px] text-[13px] font-bold whitespace-nowrap bg-[#FBE7C2] text-[#4A0F12]">
              Menu
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenFloors}
            className="ticket-zigzag focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[42px] px-3.5 pb-[6px] text-[13px] font-bold whitespace-nowrap bg-[#FBE7C2] text-[#4A0F12]">
              Floors
            </span>
          </button>
        </nav>

        {/* Right: Hanging cream paper ticket "Rate" button */}
        <button
          type="button"
          onClick={onOpenRate}
          className="ticket-zigzag ticket-hang pointer-events-auto shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: '#FBE7C2' }}
          aria-label="Rate a meal"
        >
          <span className="ticket-zigzag-wide ticket-paper-texture flex items-center justify-center gap-1.5 sm:gap-2 h-[42px] md:h-[52px] min-w-[78px] md:min-w-[144px] px-3.5 md:px-6 pb-[6px] md:pb-[7px] text-[13px] md:text-[15px] font-bold tracking-[0.01em] whitespace-nowrap bg-[#FBE7C2] text-[#4A0F12] hover:bg-[#FFF2D8] transition-colors">
            <Star className="w-3.5 h-3.5 md:w-4 md:h-4 fill-[#4A0F12] text-[#4A0F12]" aria-hidden="true" />
            <span>Rate</span>
          </span>
        </button>
      </div>
    </header>
  );
}

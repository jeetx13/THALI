import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { MEAL_ORDER, MEALS, type MealId } from '../data/menu';
import { BrandMark } from './BrandMark';

export type ActiveSection = 'hero' | 'menu' | 'range' | 'rate' | 'verdict' | 'footer';

interface NavbarProps {
  activeMealId: MealId;
  activeSection: ActiveSection;
  logoColor: string;
  onSelectMeal: (mealId: MealId) => void;
  onJumpToMenu: () => void;
  onJumpToVerdict: () => void;
  onJumpToRate: () => void;
  onResetHome: () => void;
  hideLogo?: boolean;
}

/**
 * Top bar framed by a brushed steel rail with separate zig-zag hanging paper meal tokens.
 * Active section/meal token renders in bold red; "Rate" hangs on the right as a cream ticket.
 */
export function Navbar({
  activeMealId,
  activeSection,
  logoColor,
  onSelectMeal,
  onJumpToMenu,
  onJumpToVerdict,
  onJumpToRate,
  onResetHome,
  hideLogo = false,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isLunchHero = activeSection === 'hero' && activeMealId === 'lunch';
  const activeTicketBg = isLunchHero ? '#7D1209' : '#BF2413';

  const backdropRgb = (() => {
    if (activeSection === 'footer') return '199, 164, 102';
    if (activeSection === 'menu') return '72, 42, 18';
    if (activeSection === 'rate') return '13, 86, 56';
    if (activeSection === 'range') {
      if (logoColor === '#4A0F12') return '227, 154, 11';
      return '74, 15, 18';
    }
    if (activeSection === 'verdict') {
      return logoColor === '#4A0F12' ? '235, 188, 72' : '34, 8, 8';
    }
    if (activeMealId === 'breakfast') return '227, 154, 11';
    if (activeMealId === 'dinner') return '23, 102, 140';
    return '155, 28, 16';
  })();

  const backdropTint = (() => {
    if (activeSection === 'range') {
      return logoColor === '#4A0F12' ? `rgba(${backdropRgb}, 0.74)` : `rgba(${backdropRgb}, 0.54)`;
    }
    if (activeSection === 'verdict') {
      return logoColor === '#4A0F12' ? `rgba(${backdropRgb}, 0.72)` : `rgba(${backdropRgb}, 0.58)`;
    }
    return `rgba(${backdropRgb}, 0.72)`;
  })();

  const backdropSolid = `rgb(${backdropRgb})`;

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none pt-[env(safe-area-inset-top)]">
      {/* Scroll backdrop: solid behind logo and tickets on phones; soft translucent blur on tablet/desktop */}
      <div
        aria-hidden="true"
        data-testid="nav-scroll-backdrop"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[calc(66px+env(safe-area-inset-top))] sm:h-[calc(64px+env(safe-area-inset-top))] md:h-[calc(76px+env(safe-area-inset-top))] transition-opacity duration-300 ${
          isScrolled ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="h-full w-full sm:hidden"
          style={{
            background: `linear-gradient(180deg, ${backdropSolid} 0%, ${backdropSolid} calc(54px + env(safe-area-inset-top)), transparent 100%)`,
          }}
        />
        <div
          className="hidden sm:block h-full w-full backdrop-blur-md"
          style={{
            background: `linear-gradient(180deg, ${backdropTint} 0%, ${backdropTint} 68%, transparent 100%)`,
            WebkitMaskImage: 'linear-gradient(to bottom, black 64%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, black 64%, transparent 100%)',
          }}
        />
      </div>

      {/* Brushed steel hanging bar */}
      <div className="relative z-10 steel-rail h-[6px] w-full" aria-hidden="true" />

      <div className="relative z-10 flex items-start justify-between gap-2 sm:gap-4 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-7">
        {/* Left: THALI brand mark */}
        <button
          type="button"
          onClick={onResetHome}
          data-nav-logo="true"
          aria-label="THALI home"
          className={`pointer-events-auto mt-0.5 sm:mt-2 min-h-[44px] min-w-[44px] flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 transition-opacity duration-300 shrink-0 ${
            hideLogo ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ outlineColor: logoColor }}
        >
          <BrandMark color={logoColor} />
        </button>

        {/* Center: Separate hanging paper meal tokens with serrated bottom edges */}
        <nav
          aria-label="Site sections"
          className="hidden lg:flex items-start gap-[5px] pointer-events-auto"
        >
          {MEAL_ORDER.map((mealId, index) => {
            const meal = MEALS[mealId];
            const isActive = activeSection === 'hero' && mealId === activeMealId;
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
            onClick={onJumpToMenu}
            aria-current={activeSection === 'menu' ? 'page' : undefined}
            className="ticket-zigzag ticket-hang-alt focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span
              className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[52px] min-w-[96px] px-5 pb-[7px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap transition-colors duration-300"
              style={{
                backgroundColor: activeSection === 'menu' ? '#BF2413' : '#FBE7C2',
                color: activeSection === 'menu' ? '#FBE7C2' : '#4A0F12',
              }}
            >
              Menu
            </span>
          </button>

          <button
            type="button"
            onClick={onJumpToVerdict}
            aria-current={activeSection === 'verdict' ? 'page' : undefined}
            className="ticket-zigzag ticket-hang focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span
              className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[52px] min-w-[100px] px-5 pb-[7px] text-[15px] font-bold tracking-[0.01em] whitespace-nowrap transition-colors duration-300"
              style={{
                backgroundColor: activeSection === 'verdict' ? '#360A0D' : '#FBE7C2',
                color: activeSection === 'verdict' ? '#FBE7C2' : '#4A0F12',
              }}
            >
              Verdict
            </span>
          </button>
        </nav>

        {/* Compact mobile & tablet hanging paper tokens (Menu + Verdict) */}
        <nav
          aria-label="Mobile menu links"
          className="flex lg:hidden items-start gap-[5px] pointer-events-auto"
        >
          <button
            type="button"
            onClick={onJumpToMenu}
            aria-current={activeSection === 'menu' ? 'page' : undefined}
            className="ticket-zigzag focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span
              className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[44px] md:h-[48px] px-3 md:px-5 pb-[6px] text-[12.5px] md:text-[14px] font-bold whitespace-nowrap transition-colors"
              style={{
                backgroundColor: activeSection === 'menu' ? '#BF2413' : '#FBE7C2',
                color: activeSection === 'menu' ? '#FBE7C2' : '#4A0F12',
              }}
            >
              Menu
            </span>
          </button>
          <button
            type="button"
            onClick={onJumpToVerdict}
            aria-current={activeSection === 'verdict' ? 'page' : undefined}
            className="ticket-zigzag focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: '#FBE7C2' }}
          >
            <span
              className="ticket-zigzag-shape ticket-paper-texture flex items-center justify-center h-[44px] md:h-[48px] px-3 md:px-5 pb-[6px] text-[12.5px] md:text-[14px] font-bold whitespace-nowrap transition-colors"
              style={{
                backgroundColor: activeSection === 'verdict' ? '#360A0D' : '#FBE7C2',
                color: activeSection === 'verdict' ? '#FBE7C2' : '#4A0F12',
              }}
            >
              Verdict
            </span>
          </button>
        </nav>

        {/* Right: Hanging cream paper ticket "Rate" button */}
        <button
          type="button"
          onClick={onJumpToRate}
          aria-current={activeSection === 'rate' ? 'page' : undefined}
          className="ticket-zigzag ticket-hang pointer-events-auto shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: '#FBE7C2' }}
          aria-label="Go to rating dial"
        >
          <span
            className="ticket-zigzag-wide ticket-paper-texture flex items-center justify-center gap-1.5 sm:gap-2 h-[44px] md:h-[48px] lg:h-[52px] min-w-[74px] md:min-w-[104px] lg:min-w-[138px] px-3 md:px-4 lg:px-6 pb-[6px] lg:pb-[7px] text-[12.5px] md:text-[14px] lg:text-[15px] font-bold tracking-[0.01em] whitespace-nowrap transition-colors duration-300"
            style={{
              backgroundColor: activeSection === 'rate' ? '#360A0D' : '#FBE7C2',
              color: activeSection === 'rate' ? '#FBE7C2' : '#4A0F12',
            }}
          >
            <Star
              className="w-3.5 h-3.5 lg:w-4 lg:h-4"
              style={{
                fill: activeSection === 'rate' ? '#FBE7C2' : '#4A0F12',
                color: activeSection === 'rate' ? '#FBE7C2' : '#4A0F12',
              }}
              aria-hidden="true"
            />
            <span>Rate</span>
          </span>
        </button>
      </div>
    </header>
  );
}

import type { MealConfig } from '../data/menu';

interface WallAtmosphereProps {
  meal: MealConfig;
}

/**
 * Full-bleed saturated wall background with radial spotlight, subtle mess-table plane,
 * slowly drifting botanical leaf shadows, and fine surface grain.
 */
export function WallAtmosphere({ meal }: WallAtmosphereProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Radial wall highlight behind the food group */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 50% 44%, ${meal.wallHighlight} 0%, transparent 72%)`,
          opacity: 0.72,
        }}
      />

      {/* Deep corner vignette for studio wall depth */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 95% 88% at 50% 45%, transparent 45%, ${meal.wallDeep} 100%)`,
          opacity: 0.62,
        }}
      />

      {/* Subtle wooden mess-table surface plane blending seamlessly from the sunlit wall */}
      <div
        className="absolute inset-x-0 bottom-0 h-[38%] transition-colors duration-700"
        style={{
          background: `linear-gradient(180deg, transparent 0%, rgba(255, 238, 200, 0.14) 22%, ${meal.tableTint} 44%, rgba(20, 5, 3, 0.28) 100%)`,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[28%] opacity-[0.45]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,235,195,0.035) 0px, rgba(255,235,195,0.035) 2px, rgba(20,5,3,0.035) 2px, rgba(20,5,3,0.035) 14px)',
          maskImage: 'linear-gradient(180deg, transparent 0%, black 48%, black 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 48%, black 100%)',
        }}
      />

      {/* Soft top-left drifting botanical leaf shadow (dual-layer soft penumbra, no heavy blur filter) */}
      <svg
        viewBox="0 0 640 540"
        className="leaf-sway-a absolute -top-10 -left-16 w-[56vw] max-w-[680px] h-auto"
        fill="#240708"
      >
        <g opacity="0.06" transform="scale(1.03) translate(-4 -4)">
          <path d="M-20 20 C 90 10, 175 72, 230 165 C 165 130, 90 112, 10 120 Z" />
          <path d="M-10 65 C 125 60, 245 140, 325 255 C 235 202, 140 165, 25 150 Z" />
          <path d="M30 0 C 165 -5, 305 55, 420 155 C 325 125, 210 95, 95 75 Z" />
          <path d="M120 -25 C 260 0, 390 48, 520 120 C 425 98, 300 68, 175 45 Z" />
          <path d="M-15 160 C 105 160, 200 220, 275 320 C 185 270, 95 235, 0 225 Z" />
          <path d="M60 220 C 195 225, 315 295, 410 410 C 295 340, 195 295, 85 275 Z" />
        </g>
        <g opacity="0.075">
          <path d="M-20 20 C 90 10, 175 72, 230 165 C 165 130, 90 112, 10 120 Z" />
          <path d="M-10 65 C 125 60, 245 140, 325 255 C 235 202, 140 165, 25 150 Z" />
          <path d="M30 0 C 165 -5, 305 55, 420 155 C 325 125, 210 95, 95 75 Z" />
          <path d="M120 -25 C 260 0, 390 48, 520 120 C 425 98, 300 68, 175 45 Z" />
          <path d="M-15 160 C 105 160, 200 220, 275 320 C 185 270, 95 235, 0 225 Z" />
          <path d="M60 220 C 195 225, 315 295, 410 410 C 295 340, 195 295, 85 275 Z" />
        </g>
      </svg>

      {/* Soft right/bottom-left drifting window-leaf shadows */}
      <svg
        viewBox="0 0 700 520"
        className="leaf-sway-b absolute -bottom-16 -right-12 w-[54vw] max-w-[640px] h-auto"
        fill="#1F0607"
      >
        <g opacity="0.055" transform="scale(1.03) translate(-6 -4)">
          <path d="M720 420 C 570 390, 445 315, 355 210 C 455 250, 565 295, 690 320 Z" />
          <path d="M720 310 C 590 250, 490 165, 415 55 C 505 120, 595 175, 710 215 Z" />
          <path d="M680 510 C 510 470, 350 400, 220 310 C 350 355, 490 395, 660 420 Z" />
        </g>
        <g opacity="0.07">
          <path d="M720 420 C 570 390, 445 315, 355 210 C 455 250, 565 295, 690 320 Z" />
          <path d="M720 310 C 590 250, 490 165, 415 55 C 505 120, 595 175, 710 215 Z" />
          <path d="M680 510 C 510 470, 350 400, 220 310 C 350 355, 490 395, 660 420 Z" />
        </g>
      </svg>

      {/* Sweeping sunlit diagonal shadow bands on the lower table */}
      <div
        className="absolute inset-x-0 bottom-0 h-[34%] opacity-[0.12]"
        style={{
          background:
            'linear-gradient(158deg, transparent 13%, rgba(30,7,7,0.45) 14.5%, rgba(30,7,7,0.8) 17%, rgba(30,7,7,0.4) 19.5%, transparent 21%, transparent 37%, rgba(30,7,7,0.45) 39%, rgba(30,7,7,0.75) 41%, transparent 43.5%, transparent 63%, rgba(30,7,7,0.45) 65%, rgba(30,7,7,0.7) 70%, transparent 74%)',
        }}
      />

      {/* Fine organic wall & paper grain */}
      <div className="wall-grain absolute inset-0 opacity-[0.72]" />
    </div>
  );
}

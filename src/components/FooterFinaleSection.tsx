import { useMemo } from 'react';
import {
  FOOTER_LINK_COLUMNS,
  FOOTER_SCENE_BG_SRC,
  FOOTER_STAGE_ITEMS,
  computeCroppedImageBox,
  getMessTimingsSummary,
  type FooterLinkItem,
  type FooterStageItem,
} from '../utils/footerScene';

interface FooterFinaleSectionProps {
  onNavigate: (target: FooterLinkItem['target']) => void;
  onRateTodaysMeal: () => void;
}

function StageFoodItem({ item }: { item: FooterStageItem }) {
  const cropBox = computeCroppedImageBox(item);
  const bottomPct = 100 - item.baseTopPct;

  return (
    <div
      data-testid={`footer-stage-item-${item.id}`}
      data-cluster={item.cluster}
      data-row={item.row}
      className={`pointer-events-none absolute select-none ${
        item.showOnMobile ? 'block' : 'hidden lg:block'
      }`}
      style={{
        left: `${item.centerXPct}%`,
        bottom: `${bottomPct}%`,
        width: `${item.visibleWidthPct}%`,
        transform: 'translateX(-50%)',
        zIndex: item.zIndex,
      }}
    >
      {/* Soft shadow falling to the right, matching upper-left sunlight in the scene image */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 rounded-full"
        style={{
          width: `${item.rightShadow.widthPctOfItem}%`,
          height: `${Math.round(item.rightShadow.heightPctOfStage * 9)}%`,
          transform: `translate(${-50 + item.rightShadow.offsetXPct}%, 26%)`,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(48, 22, 4, ${item.rightShadow.opacity}) 0%, rgba(48, 22, 4, ${(item.rightShadow.opacity * 0.48).toFixed(2)}) 44%, transparent 78%)`,
        }}
      />

      {/* Tight dark contact shadow hugging the exact base rim so nothing floats */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 rounded-full"
        style={{
          width: `${item.contactShadow.widthPctOfItem}%`,
          height: `${Math.round(item.contactShadow.heightPctOfStage * 6.5)}%`,
          transform: `translate(${-50 + item.contactShadow.offsetXPct}%, 30%)`,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(20, 7, 2, ${item.contactShadow.opacity}) 0%, rgba(20, 7, 2, ${(item.contactShadow.opacity * 0.5).toFixed(2)}) 50%, transparent 84%)`,
        }}
      />

      {/* Tightly aligned real transparent food PNG, warmed slightly to match scene */}
      <div
        className="relative w-full flex justify-center items-end overflow-visible"
        style={{
          filter: item.filter,
          transform: item.mirror ? 'scaleX(-1)' : undefined,
        }}
      >
        <img
          src={item.photoSrc}
          alt={item.photoAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="block h-auto max-w-none select-none pointer-events-none"
          style={{
            width: `${cropBox.imgWidthPct}%`,
            clipPath: item.clipPath,
            transform: `translate(${cropBox.translateXPct}%, ${cropBox.translateYPct}%)`,
          }}
        />
      </div>
    </div>
  );
}

/**
 * Static footer finale using the supplied 16:9 image (wall, floor, shadows & 3D red THALI letters)
 * and existing transparent food cut-outs locked inside one 16:9 stage.
 * - Desktop (1440x800): whole stage + bottom text, links, timings & red CTA fit fully visible.
 * - Phone: entire 16:9 THALI wordmark uncropped with fewer items and text stacked below.
 */
export function FooterFinaleSection({
  onNavigate,
  onRateTodaysMeal,
}: FooterFinaleSectionProps) {
  const timings = useMemo(() => getMessTimingsSummary(), []);

  return (
    <footer
      id="footer-finale"
      data-testid="footer-finale"
      aria-label="THALI finale and site links"
      className="relative w-full overflow-x-clip lg:h-[100dvh] lg:flex lg:items-center lg:justify-center"
      style={{
        background:
          'linear-gradient(180deg, #C7A466 0%, #D9B97B 62%, #EAD094 74%, #F2D696 100%)',
        color: '#2F0D07',
      }}
    >
      {/* Seamless edge-matching backdrop behind the exact 16:9 stage on viewports wider than 16:9 */}
      <img
        src={FOOTER_SCENE_BG_SRC}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full object-cover scale-105 blur-md opacity-95 select-none"
      />

      {/* Unified 16:9 stage locking food percentages to Gemini_Generated_Image_5be4882469c46912.png at every width */}
      <div
        data-testid="footer-stage-16x9"
        className="relative w-full aspect-video overflow-hidden mx-auto shrink-0"
        style={{
          width: 'min(100%, calc(100dvh * 16 / 9))',
        }}
      >
        {/* Full supplied scene image: plaster wall, curved sunlit floor, shadows & solid 3D red THALI */}
        <img
          src={FOOTER_SCENE_BG_SRC}
          alt="Sunlit sand plaster wall and floor with large 3D red THALI letters and soft leaf shadows"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 block w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Hand-placed existing food cut-outs locked to the 16:9 stage */}
        <div
          data-testid="footer-static-food-layer"
          className="pointer-events-none absolute inset-0"
        >
          {FOOTER_STAGE_ITEMS.map((item) => (
            <StageFoodItem key={item.id} item={item} />
          ))}
        </div>

        {/* Desktop bar overlaid cleanly on the empty floor, left of the sparkle-covering bowl (x: 84%-98%) */}
        <div
          data-testid="footer-desktop-bar"
          className="hidden lg:flex absolute left-0 bottom-0 items-end pl-[3.6%] pr-[1.8%] pb-[1.3%]"
          style={{ width: '82.2%', height: '13.5%', zIndex: 40 }}
        >
          <div className="grid w-full grid-cols-[1.12fr_1.48fr_1.05fr_auto] items-center gap-[2.2%]">
            <p className="text-[clamp(0.95rem,1.28vw,1.22rem)] leading-[1.18] font-bold text-[#2F0D07]">
              Rate your meal.
              <br />
              Then see your floor&apos;s verdict.
            </p>

            <nav
              aria-label="Footer navigation"
              className="grid grid-cols-3 gap-x-4 gap-y-1 text-[clamp(0.75rem,0.9vw,0.86rem)] font-semibold text-[#42180B]"
            >
              {FOOTER_LINK_COLUMNS.map((col, colIdx) => (
                <div key={colIdx} className="flex flex-col items-start gap-0.5">
                  {col.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => onNavigate(link.target)}
                      className="text-left whitespace-nowrap hover:text-[#A31B0A] hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              ))}
            </nav>

            <div className="text-[clamp(0.72rem,0.86vw,0.82rem)] leading-snug text-[#42180B]">
              <p className="font-bold text-[#2F0D07]">Open every day</p>
              <p className="mt-0.5 tabular-nums whitespace-nowrap">
                {timings.map((t, i) => (
                  <span key={t.id}>
                    {t.label} {t.window}
                    {i < timings.length - 1 ? <br /> : null}
                  </span>
                ))}
              </p>
            </div>

            <button
              type="button"
              data-testid="footer-rate-cta"
              onClick={onRateTodaysMeal}
              className="px-6 py-3 rounded-[10px] text-[clamp(0.84rem,1.0vw,0.94rem)] font-bold tracking-[0.01em] whitespace-nowrap text-[#FBE7C2] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
              style={{
                backgroundColor: '#BF2413',
                boxShadow: '0 6px 0 #6C1007, 0 12px 22px rgba(68, 22, 8, 0.28)',
              }}
            >
              Rate today&apos;s meal
            </button>
          </div>
        </div>
      </div>

      {/* Phone/tablet stacked text, links, timings, and button cleanly BELOW the uncropped 16:9 stage */}
      <div
        className="lg:hidden relative z-20 flex flex-col gap-5 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-5 pb-[max(2rem,env(safe-area-inset-bottom))]"
        style={{
          background:
            'linear-gradient(180deg, #E8CA89 0%, #F0D495 28px, #F2D696 100%)',
        }}
      >
        <p className="text-[19px] leading-[1.2] font-bold text-[#2F0D07]">
          Rate your meal.
          <br />
          Then see your floor&apos;s verdict.
        </p>

        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-3 gap-x-2 gap-y-0 text-[13.5px] font-semibold text-[#42180B]"
        >
          {FOOTER_LINK_COLUMNS.map((col, colIdx) => (
            <div key={colIdx} className="flex flex-col items-start">
              {col.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => onNavigate(link.target)}
                  className="inline-flex items-center min-h-[44px] min-w-[44px] text-left whitespace-nowrap hover:text-[#A31B0A] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
                >
                  {link.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="text-[13px] leading-snug text-[#42180B]">
          <p className="font-bold text-[#2F0D07]">Open every day</p>
          <p className="mt-0.5 tabular-nums">
            {timings.map((t, i) => (
              <span key={t.id}>
                {t.label} {t.window}
                {i < timings.length - 1 ? <br /> : null}
              </span>
            ))}
          </p>
        </div>

        <button
          type="button"
          data-testid="footer-rate-cta-mobile"
          onClick={onRateTodaysMeal}
          className="w-full py-3.5 px-7 rounded-[10px] text-[15.5px] font-bold tracking-[0.01em] whitespace-nowrap text-[#FBE7C2] transition-transform duration-150 active:translate-y-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0F12]"
          style={{
            backgroundColor: '#BF2413',
            boxShadow: '0 6px 0 #6C1007, 0 12px 22px rgba(68, 22, 8, 0.28)',
          }}
        >
          Rate today&apos;s meal
        </button>
      </div>
    </footer>
  );
}

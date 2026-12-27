import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { MealConfig } from '../data/menu';

interface FoodCompositionProps {
  meal: MealConfig;
  reducedMotion: boolean;
  /** True while preloader is still covering the hero so drop waits until reveal */
  holdEntrance?: boolean;
}

/**
 * Composes each meal from the user's transparent PNG cut-outs only.
 * Layers items front-to-back with tight contact shadows, soft wide cast shadows,
 * subtle mouse parallax, and heavy drop -> 0.94 squash -> settle entrance (< 600ms).
 */
export function FoodComposition({
  meal,
  reducedMotion,
  holdEntrance = false,
}: FoodCompositionProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dropRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Reset refs when meal changes
  useEffect(() => {
    dropRefs.current = dropRefs.current.slice(0, meal.items.length);
    shadowRefs.current = shadowRefs.current.slice(0, meal.items.length);
    parallaxRefs.current = parallaxRefs.current.slice(0, meal.items.length);
  }, [meal.id, meal.items.length]);

  // Heavy drop -> squash to 0.94 -> settle under 600ms
  useEffect(() => {
    if (holdEntrance) return;

    const ctx = gsap.context(() => {
      meal.items.forEach((item, idx) => {
        const dropEl = dropRefs.current[idx];
        const shadowEl = shadowRefs.current[idx];
        if (!dropEl) return;

        if (reducedMotion) {
          gsap.set(dropEl, { y: 0, opacity: 1, scaleX: 1, scaleY: 1 });
          if (shadowEl) gsap.set(shadowEl, { scaleX: 1, opacity: 1 });
          return;
        }

        const tl = gsap.timeline({ delay: item.dropDelay });
        gsap.set(dropEl, {
          y: -120,
          opacity: 0,
          scaleY: 1.04,
          scaleX: 0.98,
          transformOrigin: '50% 100%',
        });
        if (shadowEl) {
          gsap.set(shadowEl, {
            scaleX: 0.45,
            opacity: 0,
            transformOrigin: '50% 50%',
          });
        }

        tl.to(dropEl, {
          y: 0,
          opacity: 1,
          duration: 0.25,
          ease: 'power3.in',
        })
          .to(
            shadowEl,
            {
              scaleX: 1,
              opacity: 1,
              duration: 0.22,
              ease: 'power2.out',
            },
            '<0.03',
          )
          .to(dropEl, {
            scaleY: 0.94,
            scaleX: 1.035,
            duration: 0.08,
            ease: 'power2.out',
          })
          .to(dropEl, {
            scaleY: 1,
            scaleX: 1,
            duration: 0.2,
            ease: 'back.out(1.8)',
          });
      });
    }, stageRef);

    return () => ctx.revert();
  }, [meal.id, meal.items, reducedMotion, holdEntrance]);

  // Subtle mouse parallax on desktop pointers
  useEffect(() => {
    if (reducedMotion || !isDesktop) return;

    const setters = meal.items.map((_, idx) => {
      const el = parallaxRefs.current[idx];
      if (!el) return null;
      return {
        x: gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' }),
      };
    });

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      setters.forEach((setter, idx) => {
        if (!setter) return;
        const depth = meal.items[idx]?.parallaxDepth ?? 0;
        setter.x(nx * 14 * depth);
        setter.y(ny * 7 * depth);
      });
    };

    const handleLeave = () => {
      setters.forEach((setter) => {
        setter?.x(0);
        setter?.y(0);
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [meal.id, meal.items, reducedMotion, isDesktop]);

  return (
    <div
      ref={stageRef}
      key={meal.id}
      data-testid="food-stage"
      data-meal={meal.id}
      className="relative w-full md:w-[74vw] max-w-[1100px] h-[30vh] min-h-[175px] max-h-[340px] sm:h-[34vh] md:h-[44vh] md:min-h-[250px] md:max-h-[430px] mx-auto select-none pointer-events-none"
    >
      {meal.items.map((item, idx) => {
        const placement = isDesktop ? item.desktop : item.mobile;
        const visibleWidthPct = item.visibleWidthRatio * 100;
        const shiftX = 50 - item.opaqueCenterXPct;
        const shiftY = item.bottomPadRatio * 100;
        const isSmallKatori = item.kind === 'bowl';
        const isGlass = item.kind === 'glass';

        return (
          <div
            key={item.id}
            className="absolute"
            style={{
              left: `${placement.centerX}%`,
              bottom: `${placement.liftBottom}%`,
              width: `${placement.imgWidth}%`,
              transform: 'translateX(-50%)',
              zIndex: item.zIndex,
            }}
          >
            {/* Unified table shadow layer: soft wide cast shadow + tight contact shadow */}
            <div
              ref={(el) => {
                shadowRefs.current[idx] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0"
            >
              {/* Soft wide directional cast shadow (light from upper-left) */}
              <div
                className="absolute left-1/2 bottom-0"
                style={{
                  width: `${Math.min(116, visibleWidthPct * (isGlass ? 2.0 : 1.24))}%`,
                  height: isSmallKatori ? '28px' : isGlass ? '32px' : '42px',
                  transform: `translate(-39%, ${isSmallKatori ? '44%' : '42%'})`,
                  background:
                    'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(26, 6, 4, 0.34) 0%, rgba(26, 6, 4, 0.17) 36%, rgba(26, 6, 4, 0.06) 66%, transparent 86%)',
                }}
              />
              {/* Tight contact shadow hugging the steel base */}
              <div
                className="absolute left-1/2 bottom-0"
                style={{
                  width: `${visibleWidthPct * (isGlass ? 0.98 : 0.82)}%`,
                  height: isSmallKatori ? '14px' : isGlass ? '15px' : '20px',
                  transform: 'translate(-48%, 36%)',
                  background:
                    'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(18, 3, 2, 0.62) 0%, rgba(18, 3, 2, 0.32) 48%, rgba(18, 3, 2, 0.08) 76%, transparent 94%)',
                }}
              />
            </div>

            {/* Heavy drop + squash target */}
            <div
              ref={(el) => {
                dropRefs.current[idx] = el;
              }}
              className="relative w-full"
            >
              {/* Subtle mouse parallax target */}
              <div
                ref={(el) => {
                  parallaxRefs.current[idx] = el;
                }}
                className="relative w-full"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="block w-full h-auto max-w-none"
                  style={{
                    clipPath: item.clipPath,
                    transform: `translate(${shiftX}%, ${shiftY}%) rotate(${placement.rotate ?? 0}deg)`,
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

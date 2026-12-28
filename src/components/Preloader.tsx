import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const PRELOADER_SEEN_KEY = 'thali_preloader_seen';

interface PreloaderProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

/**
 * White-background brand preloader: steel thali drops in, katoris drop in with heavy squash,
 * the THALI logo forms, then smoothly flies into the top-left navbar logo position.
 */
export function Preloader({ onComplete, reducedMotion }: PreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const logoGroupRef = useRef<HTMLDivElement>(null);
  const thaliBaseRef = useRef<SVGPathElement>(null);
  const thaliShadowRef = useRef<SVGEllipseElement>(null);
  const katoriLeftRef = useRef<SVGGElement>(null);
  const katoriMidRef = useRef<SVGGElement>(null);
  const katoriRightRef = useRef<SVGGElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const sparksRef = useRef<SVGGElement>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const finish = () => {
      if (!completedRef.current) {
        completedRef.current = true;
        try {
          window.sessionStorage.setItem(PRELOADER_SEEN_KEY, '1');
        } catch {
          // Ignore storage errors (private mode / blocked storage)
        }
        onCompleteRef.current();
      }
    };

    if (reducedMotion) {
      finish();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.in' },
      });

      gsap.set(thaliBaseRef.current, { y: -120, opacity: 0, scaleY: 1, transformOrigin: 'center bottom' });
      gsap.set(thaliShadowRef.current, { scaleX: 0.35, opacity: 0, transformOrigin: 'center center' });
      gsap.set([katoriLeftRef.current, katoriMidRef.current, katoriRightRef.current], {
        y: -120,
        opacity: 0,
        scaleY: 1.06,
        scaleX: 0.96,
        transformOrigin: 'center bottom',
      });
      gsap.set(wordmarkRef.current, { y: -80, opacity: 0, scaleY: 1.08, transformOrigin: 'center bottom' });
      gsap.set('.preloader-fleck', { opacity: 0, scale: 0, transformOrigin: 'center center' });

      // 1. Thali base drops 120px, squashes to 0.94, settles
      tl.to(thaliBaseRef.current, { y: 0, opacity: 1, duration: 0.28 })
        .to(thaliShadowRef.current, { scaleX: 1, opacity: 0.22, duration: 0.24 }, '<0.04')
        .to(thaliBaseRef.current, { scaleY: 0.94, scaleX: 1.03, duration: 0.09, ease: 'power2.out' })
        .to(thaliBaseRef.current, { scaleY: 1, scaleX: 1, duration: 0.18, ease: 'back.out(2.1)' });

      // 2. Three katoris drop in with crisp stagger + squash
      const katoris = [katoriLeftRef.current, katoriMidRef.current, katoriRightRef.current];
      katoris.forEach((el, idx) => {
        tl.to(
          el,
          { y: 0, opacity: 1, duration: 0.22, ease: 'power3.in' },
          idx === 0 ? '-=0.14' : '-=0.14',
        )
          .to(el, { scaleY: 0.94, scaleX: 1.05, duration: 0.07, ease: 'power2.out' })
          .to(el, { scaleY: 1, scaleX: 1, duration: 0.14, ease: 'back.out(2.2)' });
      });

      // 3. Bold THALI wordmark drops and locks in with tiny spice flecks
      tl.to(wordmarkRef.current, { y: 0, opacity: 1, duration: 0.25, ease: 'power3.in' }, '-=0.18')
        .to(wordmarkRef.current, { scaleY: 0.94, scaleX: 1.03, duration: 0.08, ease: 'power2.out' })
        .to(wordmarkRef.current, { scaleY: 1, scaleX: 1, duration: 0.16, ease: 'back.out(2)' })
        .to(
          '.preloader-fleck',
          {
            opacity: 1,
            scale: 1,
            x: (i: number) => (i % 2 === 0 ? -1 : 1) * (18 + (i % 4) * 14),
            y: (i: number) => -14 - (i % 3) * 16,
            rotation: (i: number) => (i % 2 === 0 ? -1 : 1) * (40 + i * 12),
            duration: 0.28,
            ease: 'power2.out',
            stagger: 0.02,
          },
          '-=0.22',
        )
        .to('.preloader-fleck', { opacity: 0, duration: 0.2, ease: 'power1.in' }, '+=0.08');

      // 4. Fly the formed brand mark directly into the nav bar anchor
      tl.add(() => {
        const groupEl = logoGroupRef.current;
        const targetEl = document.querySelector('[data-nav-logo]') as HTMLElement | null;
        if (!groupEl || !targetEl || !overlayRef.current) {
          finish();
          return;
        }
        const fromRect = groupEl.getBoundingClientRect();
        const toRect = targetEl.getBoundingClientRect();

        const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
        const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
        const scale = Math.max(0.28, Math.min(0.6, toRect.width / fromRect.width));

        const flyTl = gsap.timeline({ onComplete: finish });
        flyTl.to(
          groupEl,
          {
            x: dx,
            y: dy,
            scale,
            duration: 0.56,
            ease: 'power3.inOut',
          },
          0,
        );
        flyTl.to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.42,
            ease: 'power2.out',
          },
          0.22,
        );
      }, '+=0.14');
    }, overlayRef);

    // Safety fallback so preloader never strands users even if tab is throttled
    const safetyTimer = window.setTimeout(finish, 3200);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={overlayRef}
      data-testid="preloader"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
      aria-label="Loading THALI"
      role="status"
    >
      <div
        ref={logoGroupRef}
        className="relative flex flex-col items-center justify-center px-6"
      >
        <div
          ref={wordmarkRef}
          className="font-display text-[clamp(4.4rem,13vw,7.4rem)] leading-[0.84] tracking-[0.015em] text-[#2A2827] select-none"
        >
          THALI
        </div>

        <svg
          viewBox="0 0 280 86"
          className="w-[clamp(200px,54vw,270px)] h-auto -mt-1 overflow-visible"
          aria-hidden="true"
        >
          {/* Accent spice/herb flecks matching the preloader reference burst */}
          <g ref={sparksRef}>
            <circle className="preloader-fleck" cx="42" cy="18" r="6" fill="#BF2413" />
            <ellipse className="preloader-fleck" cx="30" cy="36" rx="7" ry="4" fill="#E39A0B" />
            <circle className="preloader-fleck" cx="56" cy="4" r="5" fill="#12704A" />
            <rect className="preloader-fleck" x="230" y="14" width="14" height="5" rx="2.5" fill="#E39A0B" />
            <circle className="preloader-fleck" cx="242" cy="34" r="5.5" fill="#BF2413" />
            <ellipse className="preloader-fleck" cx="226" cy="4" rx="6" ry="4.5" fill="#17668C" />
            <circle className="preloader-fleck" cx="20" cy="22" r="4" fill="#12704A" />
            <rect className="preloader-fleck" x="248" y="20" width="10" height="4" rx="2" fill="#17668C" />
          </g>

          {/* Soft base shadow */}
          <ellipse ref={thaliShadowRef} cx="140" cy="76" rx="108" ry="6.5" fill="#2A2827" />

          {/* Left katori */}
          <g ref={katoriLeftRef}>
            <path d="M52 24H102L96 42C94.5 46 90.5 48 86 48H68C63.5 48 59.5 46 58 42L52 24Z" fill="#2A2827" />
            <ellipse cx="77" cy="24" rx="25" ry="4.5" fill="#4B4846" />
            <ellipse cx="77" cy="24" rx="19" ry="2.6" fill="#E39A0B" />
          </g>

          {/* Center katori */}
          <g ref={katoriMidRef}>
            <path d="M113 18H167L160 40C158.5 45 154 48 149 48H131C126 48 121.5 45 120 40L113 18Z" fill="#2A2827" />
            <ellipse cx="140" cy="18" rx="27" ry="5" fill="#4B4846" />
            <ellipse cx="140" cy="18" rx="20.5" ry="2.8" fill="#BF2413" />
          </g>

          {/* Right katori */}
          <g ref={katoriRightRef}>
            <path d="M178 24H228L222 42C220.5 46 216.5 48 212 48H194C189.5 48 185.5 46 184 42L178 24Z" fill="#2A2827" />
            <ellipse cx="203" cy="24" rx="25" ry="4.5" fill="#4B4846" />
            <ellipse cx="203" cy="24" rx="19" ry="2.6" fill="#12704A" />
          </g>

          {/* Brushed steel thali plate silhouette */}
          <path
            ref={thaliBaseRef}
            d="M16 48H264C264 48 256 71 232 71H48C24 71 16 48 16 48Z"
            fill="#2A2827"
          />
        </svg>
      </div>
    </div>
  );
}

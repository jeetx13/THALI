interface BrandMarkProps {
  color?: string;
  className?: string;
}

/**
 * Compact geometric THALI brand mark: chunky display wordmark resting over a minimal steel thali lip.
 */
export function BrandMark({ color = '#4A0F12', className = '' }: BrandMarkProps) {
  return (
    <span className={`inline-flex flex-col items-center leading-none select-none ${className}`}>
      <span
        className="font-display text-[23px] sm:text-[31px] tracking-[0.02em] leading-[0.84] uppercase"
        style={{ color }}
      >
        THALI
      </span>
      <svg
        viewBox="0 0 92 14"
        className="w-[62px] sm:w-[86px] h-[9px] sm:h-[12px] mt-[2px]"
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M3 2H89C89 2 85.5 11.5 76.5 11.5H15.5C6.5 11.5 3 2 3 2Z"
          fill={color}
        />
        <rect x="20" y="0.5" width="16" height="3" rx="1.5" fill={color} opacity="0.55" />
        <rect x="39" y="0.5" width="14" height="3" rx="1.5" fill={color} opacity="0.55" />
        <rect x="56" y="0.5" width="16" height="3" rx="1.5" fill={color} opacity="0.55" />
      </svg>
    </span>
  );
}

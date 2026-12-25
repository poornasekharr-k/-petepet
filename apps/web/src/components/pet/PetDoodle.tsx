import type { SVGProps } from "react";

interface HandDrawnArrowProps extends SVGProps<SVGSVGElement> {
  className?: string;
}

export function HandDrawnArrow({ className = "w-16 h-12", ...props }: HandDrawnArrowProps) {
  return (
    <svg
      viewBox="0 0 96 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M8 14C24 10 46 18 62 34C70 42 76 47 84 49"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M72 37L86 49L71 57"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PawPrintDoodle({ className = "w-7 h-7", ...props }: HandDrawnArrowProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <ellipse cx="14" cy="17" rx="4.2" ry="5.5" transform="rotate(-14 14 17)" />
      <ellipse cx="24" cy="12" rx="4.2" ry="5.5" />
      <ellipse cx="34" cy="17" rx="4.2" ry="5.5" transform="rotate(14 34 17)" />
      <ellipse cx="9.5" cy="27" rx="3.6" ry="4.8" transform="rotate(-24 9.5 27)" />
      <path d="M16 32.5C16 27.5 19.8 24 24 24C28.2 24 32 27.5 32 32.5C32 36.8 29.2 39 26.2 39C24.8 39 24.4 38.2 24 38.2C23.6 38.2 23.2 39 21.8 39C18.8 39 16 36.8 16 32.5Z" />
    </svg>
  );
}

export function SparkleStarDoodle({ className = "w-8 h-8", ...props }: HandDrawnArrowProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M24 4L28.2 18.8L43 23L28.2 27.2L24 42L19.8 27.2L5 23L19.8 18.8L24 4Z"
        fill="currentColor"
        stroke="#202020"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MotionLinesDoodle({ className = "w-10 h-10", ...props }: HandDrawnArrowProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M8 22L22 14M10 31L27 27M15 39L28 38"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

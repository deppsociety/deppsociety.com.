import React from 'react';

export function BrandLogo({ showTagline = false }: { showTagline?: boolean }) {
  return (
    <div className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="32" height="32" stroke="#C9A45C" strokeWidth="1.2" />
        <path d="M18 5L31 18L18 31L5 18L18 5Z" stroke="#C9A45C" strokeWidth="1" opacity="0.7" />
        <path
          d="M14 12H18.2C21.5 12 23.5 14.3 23.5 18C23.5 21.7 21.5 24 18.2 24H14V12Z"
          stroke="#F4EFE6"
          strokeWidth="1.5"
        />
        <circle cx="18" cy="18" r="1.5" fill="#C9A45C" />
      </svg>
      <div className="flex flex-col">
        <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] text-[#F4EFE6] leading-none">
          DEPP SOCIETY
        </span>
        {showTagline && (
          <span className="text-[10px] tracking-[0.22em] text-[#C9A45C] mt-1">
            THE ART · THE LEGACY · THE EXPERIENCE
          </span>
        )}
      </div>
    </div>
  );
}

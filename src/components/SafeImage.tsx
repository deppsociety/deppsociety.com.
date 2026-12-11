import React, { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  aspectClass = '',
  fallbackTitle = 'DEPP SOCIETY',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#141418] via-[#1C1C22] to-[#09090B] border border-[#C9A45C]/20 p-6 text-center ${aspectClass}`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-70"
        >
          <rect x="3" y="3" width="30" height="30" stroke="#C9A45C" strokeWidth="1" />
          <path d="M18 7L29 18L18 29L7 18L18 7Z" stroke="#C9A45C" strokeWidth="1" />
        </svg>
        <span className="font-serif text-sm tracking-widest text-[#C9A45C]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

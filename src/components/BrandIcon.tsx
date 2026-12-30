import { useState } from 'react';
import { BRAND_ICON_FALLBACK_URL, BRAND_ICON_PRIMARY_URL } from '../data/curriculum';

interface BrandIconProps {
  size?: 'sm' | 'md';
}

export function BrandIcon({ size = 'sm' }: BrandIconProps) {
  const [source, setSource] = useState<'primary' | 'fallback' | 'svg'>('primary');
  const dims = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';

  if (source === 'svg') {
    return (
      <div
        className={`${dims} rounded-sm bg-light-primary border border-light-outline-variant flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-light-on-primary" fill="none">
          <path
            d="M4 6.5L12 10.5L20 6.5V17L12 20.5L4 17V6.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8 9.5L11.5 13L16.5 7.5"
            stroke="#86F2E4"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-sm overflow-hidden border border-light-outline-variant bg-light-primary shrink-0`}
    >
      <img
        src={source === 'primary' ? BRAND_ICON_PRIMARY_URL : BRAND_ICON_FALLBACK_URL}
        alt="Internal Check game icon"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover ${source === 'fallback' ? 'scale-125' : ''}`}
        onError={() => {
          setSource((prev) => (prev === 'primary' ? 'fallback' : 'svg'));
        }}
      />
    </div>
  );
}

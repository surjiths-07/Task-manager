import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-9 h-9' }) => (
  <div
    className={`${className} rounded-lg bg-gradient-to-br from-primary-container via-primary to-secondary flex items-center justify-center shadow-[0_4px_12px_rgba(79,70,229,0.28)] flex-shrink-0`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
      <path
        d="M5 12.5L9.5 17L19 7.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 7H12"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

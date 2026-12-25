import React from 'react';
import type { Language } from '../shared/types';
import { BRAND } from '../lib/i18n';

interface LogoProps {
  lang?: Language;
  showText?: boolean;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const CalorieFastLogo: React.FC<LogoProps> = ({
  lang = 'ar',
  showText = true,
  showTagline = false,
  size = 'md',
  className = '',
}) => {
  const iconDims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const titleSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-base';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`${iconDims} rounded-xl bg-gradient-to-br from-[#176B45] to-[#115235] flex items-center justify-center shadow-sm ring-1 ring-[#55C98B]/30 shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-[68%] h-[68%]" fill="none">
          <circle cx="18" cy="18" r="11" stroke="#FFFFFF" strokeWidth="2.4" strokeOpacity="0.92" />
          <path
            d="M18 9.5C21.5 11.2 24 14.5 24 18.5C24 22.1 21.3 25 18 25C14.7 25 12 22.1 12 18.5C12 15.8 13.7 13.3 16 12.1C15.8 14.4 16.9 15.8 18 16.2C17.4 14.1 17.5 11.5 18 9.5Z"
            fill="#55C98B"
          />
          <circle cx="24.5" cy="10.5" r="2.2" fill="#F4A340" />
        </svg>
      </div>
      {showText && (
        <div className="leading-tight min-w-0">
          <div className={`${titleSize} font-bold tracking-tight text-[#17251D] dark:text-[#EBF3EE] flex items-center gap-1.5 whitespace-nowrap`}>
            <span className="font-en">{BRAND.nameEn}</span>
            <span className="text-[#176B45] dark:text-[#55C98B] text-[0.75em] font-semibold">|</span>
            <span className="font-ar text-[0.92em]">{BRAND.nameAr}</span>
          </div>
          {showTagline && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {lang === 'ar' ? BRAND.taglineAr : BRAND.taglineEn}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

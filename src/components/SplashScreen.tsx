import React, { useEffect, useState } from 'react';
import { CalorieFastLogo } from './CalorieFastLogo';
import type { Language } from '../shared/types';
import { BRAND } from '../lib/i18n';

interface SplashScreenProps {
  lang: Language;
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ lang, onDone }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setFading(true), 650);
    const t2 = window.setTimeout(() => onDone(), 950);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F5F8F6] dark:bg-[#0C1410] transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4 px-6 text-center">
        <CalorieFastLogo lang={lang} size="lg" showText={false} />
        <div>
          <h1 className="text-2xl font-bold text-[#17251D] dark:text-[#EBF3EE] tracking-tight font-en">
            {BRAND.nameEn}
          </h1>
          <p className="text-sm font-semibold text-[#176B45] dark:text-[#55C98B] mt-0.5">
            {BRAND.nameAr}
          </p>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'ar' ? BRAND.taglineAr : BRAND.taglineEn}
        </p>
      </div>
    </div>
  );
};

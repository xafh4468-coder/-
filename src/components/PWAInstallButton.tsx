import React, { useState } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { tr } from '../lib/i18n';
import type { Language } from '../shared/types';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'sidebar' | 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'sidebar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const label = isInstallable
    ? tr(lang, 'تثبيت التطبيق على الهاتف', 'Install App')
    : tr(lang, 'تنزيل كتطبيق على الهاتف', 'Install on Phone');

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#176B45] hover:bg-[#115235] text-white text-[11px] font-bold transition-colors shrink-0"
          aria-label={label}
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">{tr(lang, 'تثبيت', 'Install')}</span>
        </button>
      ) : variant === 'card' ? (
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-[#176B45]/30 dark:border-[#55C98B]/30 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#176B45]/10 dark:bg-[#55C98B]/15 text-[#176B45] dark:text-[#55C98B] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold">{tr(lang, 'تثبيت كالوري فاست على هاتفك', 'Install CALORIE FAST on Your Phone')}</div>
              <div className="text-xs text-slate-500">
                {tr(
                  lang,
                  'افتحه مباشرة من الشاشة الرئيسية مثل تطبيق أصلي مع دعم العمل السريع دون اتصال جزئي.',
                  'Launch right from your home screen like a native app with fast offline caching.'
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-xs font-bold transition-colors"
          >
            <Download className="w-4 h-4" />
            {label}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#176B45]/10 hover:bg-[#176B45] text-[#176B45] dark:text-[#55C98B] hover:text-white border border-[#176B45]/25 dark:border-[#55C98B]/25 text-xs font-bold transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{label}</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-[#17251D] dark:text-[#EBF3EE]">
                {isIOS
                  ? tr(lang, 'تثبيت على iPhone / iPad', 'Install on iPhone / iPad')
                  : tr(lang, 'تثبيت التطبيق عبر Chrome', 'Install from Chrome')}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-slate-600 dark:text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  {tr(lang, 'اضغط على أيقونة المشاركة', 'Tap the Share button')}{' '}
                  <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#176B45]" />{' '}
                  {tr(lang, 'في شريط Safari.', 'in Safari toolbar.')}
                </li>
                <li>
                  {tr(
                    lang,
                    'مرر للأسفل واختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).',
                    'Scroll down and tap "Add to Home Screen".'
                  )}
                </li>
                <li>{tr(lang, 'اضغط "إضافة" ليظهر التطبيق بأيقونته على شاشة هاتفك.', 'Tap "Add" to place the app on your home screen.')}</li>
              </ol>
            ) : (
              <ol className="text-sm text-slate-600 dark:text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>{tr(lang, 'افتح رابط الموقع المنشور مباشرة في متصفح Google Chrome على الهاتف.', 'Open the published app link directly in Google Chrome.')}</li>
                <li>{tr(lang, 'اضغط قائمة النقاط الثلاث (⋮) في أعلى المتصفح.', 'Tap the three-dot menu (⋮) in the browser toolbar.')}</li>
                <li>
                  {tr(
                    lang,
                    'اختر "تثبيت التطبيق" (Install app) أو "الإضافة إلى الشاشة الرئيسية".',
                    'Choose "Install app" or "Add to Home screen".'
                  )}
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold"
            >
              {tr(lang, 'فهمت', 'Got it')}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

import React from 'react';
import { Globe, Moon, Sun, ShieldCheck, Bell, UserCog, LogOut } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { tr } from '../lib/i18n';

export const SettingsPage: React.FC = () => {
  const {
    lang,
    setLang,
    theme,
    setTheme,
    user,
    profile,
    updateUserProfile,
    openProfileSetup,
    openAuthModal,
    logout,
  } = useApp();

  const togglePref = async (key: 'privacyShareUsage' | 'consentSaveImages' | 'notifySystem' | 'notifyUpdates' | 'notifySupport') => {
    if (!user || !profile) {
      openAuthModal();
      return;
    }
    await updateUserProfile({ [key]: !profile[key] });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">{tr(lang, 'الإعدادات والتفضيلات', 'Settings & Preferences')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {tr(
            lang,
            'تحكم في اللغة والمظهر والخصوصية وتفضيلات الإشعارات.',
            'Manage language, appearance, privacy, and notification preferences.'
          )}
        </p>
      </div>

      <PWAInstallButton lang={lang} variant="card" />

      {/* Language & Appearance */}
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-[#176B45] dark:text-[#55C98B]" />
            <div>
              <div className="text-sm font-bold">{tr(lang, 'اللغة', 'Language')}</div>
              <div className="text-xs text-slate-500">{tr(lang, 'العربية (RTL) أو الإنجليزية (LTR)', 'Arabic (RTL) or English (LTR)')}</div>
            </div>
          </div>
          <div className="flex gap-1.5 bg-[#F5F8F6] dark:bg-[#0C1410] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setLang('ar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                lang === 'ar' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                lang === 'en' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-emerald-950 pt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {theme === 'light' ? (
              <Sun className="w-5 h-5 text-[#F4A340]" />
            ) : (
              <Moon className="w-5 h-5 text-[#55C98B]" />
            )}
            <div>
              <div className="text-sm font-bold">{tr(lang, 'المظهر', 'Appearance')}</div>
              <div className="text-xs text-slate-500">{tr(lang, 'الوضع الفاتح أو الداكن', 'Light or dark mode')}</div>
            </div>
          </div>
          <div className="flex gap-1.5 bg-[#F5F8F6] dark:bg-[#0C1410] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                theme === 'light' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tr(lang, 'فاتح', 'Light')}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                theme === 'dark' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tr(lang, 'داكن', 'Dark')}
            </button>
          </div>
        </div>
      </div>

      {/* Nutrition Profile */}
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <UserCog className="w-5 h-5 text-[#176B45] dark:text-[#55C98B]" />
          <div>
            <div className="text-sm font-bold">{tr(lang, 'إعداد الملف الغذائي', 'Nutrition Profile')}</div>
            <div className="text-xs text-slate-500">
              {tr(
                lang,
                'تحديث العمر، الطول، الوزن، مستوى النشاط والهدف العام.',
                'Update optional age, height, weight, activity level, and general goal.'
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => (user ? openProfileSetup() : openAuthModal())}
          className="px-4 py-2 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-xs font-semibold"
        >
          {tr(lang, 'تعديل البيانات', 'Edit Profile')}
        </button>
      </div>

      {/* Privacy & Notifications */}
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#176B45] dark:text-[#55C98B]" />
          {tr(lang, 'الخصوصية والإشعارات', 'Privacy & Notifications')}
        </h2>

        {(
          [
            {
              key: 'consentSaveImages' as const,
              title: tr(lang, 'موافقة حفظ مراجع الصور', 'Consent to Save Image References'),
              desc: tr(lang, 'تفضيل اختياري للخصوصية داخل حسابك.', 'Optional privacy preference for your account.'),
            },
            {
              key: 'privacyShareUsage' as const,
              title: tr(lang, 'مشاركة بيانات تحسين الأداء', 'Share Usage Diagnostics'),
              desc: tr(lang, 'بيانات إحصائية غير شخصية لتحسين الخدمة.', 'Anonymous usage metrics to improve reliability.'),
            },
            {
              key: 'notifySystem' as const,
              title: tr(lang, 'إشعارات النظام', 'System Notifications'),
              desc: tr(lang, 'إعلانات وتحديثات مهمة من المنصة.', 'Important platform updates and notices.'),
            },
            {
              key: 'notifySupport' as const,
              title: tr(lang, 'إشعارات الدعم والبلاغات', 'Support & Issue Updates'),
              desc: tr(lang, 'عند الرد على تذاكر الدعم أو بلاغاتك.', 'When admins respond to tickets or issues.'),
            },
          ]
        ).map((item) => {
          const checked = Boolean(profile?.[item.key]);
          return (
            <div key={item.key} className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <Bell className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="text-xs text-slate-500">{item.desc}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => togglePref(item.key)}
                className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                  checked ? 'bg-[#176B45]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
                aria-pressed={checked}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    checked ? 'end-1' : 'start-1'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {user && (
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-sm font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40"
        >
          <LogOut className="w-4 h-4" />
          {tr(lang, 'تسجيل الخروج', 'Sign Out')}
        </button>
      )}
    </div>
  );
};

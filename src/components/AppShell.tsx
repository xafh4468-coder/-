import React, { useState } from 'react';
import {
  Home,
  Camera,
  CalendarDays,
  Search,
  Heart,
  ChefHat,
  Scale,
  MessageCircle,
  BarChart3,
  Users,
  Crown,
  Star,
  AlertTriangle,
  LifeBuoy,
  Bell,
  User,
  Settings,
  ShieldCheck,
  Menu,
  X,
  Globe,
  Moon,
  Sun,
  LogOut,
  Megaphone,
  Wrench,
  MailCheck,
  RefreshCw,
} from 'lucide-react';
import { useApp } from './AppContext';
import { CalorieFastLogo } from './CalorieFastLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineBanner } from './OfflineBanner';
import { NAV_LABELS, tr } from '../lib/i18n';
import type { AppRoute } from '../shared/types';

interface NavItem {
  route: AppRoute;
  labelKey: keyof typeof NAV_LABELS;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    lang,
    setLang,
    theme,
    setTheme,
    user,
    emailVerified,
    resendVerification,
    refreshAuthUser,
    openAuthModal,
    logout,
    isEligibleAdmin,
    isAdminUnlocked,
    publicSettings,
    unreadNotificationsCount,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const primaryNav: NavItem[] = [
    { route: '/', labelKey: 'home', icon: Home },
    { route: '/scanner', labelKey: 'scanner', icon: Camera },
    { route: '/diary', labelKey: 'diary', icon: CalendarDays },
    { route: '/search', labelKey: 'search', icon: Search },
    { route: '/statistics', labelKey: 'statistics', icon: BarChart3 },
  ];

  const secondaryNav: NavItem[] = [
    { route: '/favorites', labelKey: 'favorites', icon: Heart },
    { route: '/recipes', labelKey: 'recipes', icon: ChefHat },
    { route: '/compare', labelKey: 'compare', icon: Scale },
    { route: '/assistant', labelKey: 'assistant', icon: MessageCircle },
    { route: '/community', labelKey: 'community', icon: Users },
    { route: '/feedback', labelKey: 'feedback', icon: Star },
    { route: '/issues', labelKey: 'issues', icon: AlertTriangle },
    { route: '/subscriptions', labelKey: 'subscriptions', icon: Crown },
    { route: '/support', labelKey: 'support', icon: LifeBuoy },
    { route: '/notifications', labelKey: 'notifications', icon: Bell, badge: unreadNotificationsCount },
    { route: '/profile', labelKey: 'profile', icon: User },
    { route: '/settings', labelKey: 'settings', icon: Settings },
  ];

  const mobileBottomNav: NavItem[] = [
    { route: '/', labelKey: 'home', icon: Home },
    { route: '/scanner', labelKey: 'scanner', icon: Camera },
    { route: '/diary', labelKey: 'diary', icon: CalendarDays },
    { route: '/statistics', labelKey: 'statistics', icon: BarChart3 },
    { route: '/profile', labelKey: 'profile', icon: User },
  ];

  const handleNav = (r: AppRoute) => {
    navigate(r);
    setDrawerOpen(false);
  };

  const isMaintenanceBlocked =
    Boolean(publicSettings.maintenanceMode) && !isEligibleAdmin && route !== '/admin';

  const announcementText =
    publicSettings.announcementEnabled || publicSettings.bannerEnabled
      ? lang === 'ar'
        ? publicSettings.bannerAr
        : publicSettings.bannerEn
      : '';

  const renderNavBtn = (item: NavItem) => {
    const Icon = item.icon;
    const active = route === item.route || (item.route === '/feedback' && route === '/reviews');
    return (
      <button
        key={item.route}
        type="button"
        onClick={() => handleNav(item.route)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          active
            ? 'bg-[#176B45] text-white shadow-xs'
            : 'text-slate-700 dark:text-slate-300 hover:bg-[#176B45]/8 dark:hover:bg-white/5'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span className="truncate flex-1 text-start">{NAV_LABELS[item.labelKey][lang]}</span>
        {item.badge && item.badge > 0 ? (
          <span
            className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full tabular-nums ${
              active ? 'bg-white text-[#176B45]' : 'bg-[#F4A340] text-[#17251D]'
            }`}
          >
            {item.badge > 9 ? '9+' : item.badge}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F8F6] dark:bg-[#0C1410] text-[#17251D] dark:text-[#EBF3EE] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 fixed inset-y-0 start-0 bg-white dark:bg-[#14201A] border-e border-slate-200/80 dark:border-emerald-950 z-30">
        <div className="p-4 border-b border-slate-100 dark:border-emerald-950">
          <button type="button" onClick={() => handleNav('/')} className="text-start w-full">
            <CalorieFastLogo lang={lang} showTagline size="sm" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="space-y-0.5">{primaryNav.map(renderNavBtn)}</div>
          <div className="my-3 border-t border-slate-100 dark:border-emerald-950" />
          <div className="space-y-0.5">{secondaryNav.map(renderNavBtn)}</div>

          {isAdminUnlocked && (
            <>
              <div className="my-3 border-t border-slate-100 dark:border-emerald-950" />
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  route === '/admin'
                    ? 'bg-[#176B45] text-white'
                    : 'bg-amber-500/15 text-amber-800 dark:text-[#F4A340] hover:bg-amber-500/25'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">{NAV_LABELS.admin[lang]}</span>
              </button>
            </>
          )}
        </nav>

        <div className="p-3 border-t border-slate-100 dark:border-emerald-950 space-y-2">
          <PWAInstallButton lang={lang} variant="sidebar" />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-900 hover:bg-slate-50 dark:hover:bg-white/5"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-900 hover:bg-slate-50 dark:hover:bg-white/5"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{theme === 'light' ? tr(lang, 'داكن', 'Dark') : tr(lang, 'فاتح', 'Light')}</span>
            </button>
          </div>
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{tr(lang, 'تسجيل الخروج', 'Sign Out')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="w-full py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-xs font-semibold transition-colors"
            >
              {tr(lang, 'تسجيل الدخول / إنشاء حساب', 'Sign In / Sign Up')}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ms-64">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 dark:bg-[#14201A]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-emerald-950 flex items-center justify-between px-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => handleNav('/')} className="truncate">
              <CalorieFastLogo lang={lang} size="sm" />
            </button>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <PWAInstallButton lang={lang} variant="compact" />
            <button
              type="button"
              onClick={() => handleNav('/notifications')}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-[#F4A340]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="px-2 py-1 rounded-lg text-xs font-bold text-[#176B45] dark:text-[#55C98B] hover:bg-slate-100 dark:hover:bg-white/5"
            >
              {lang === 'ar' ? 'EN' : 'ع'}
            </button>
          </div>
        </header>

        {/* Global Announcement Banner */}
        {announcementText && (
          <div className="bg-[#176B45] text-white px-4 py-2 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 text-center">
            <Megaphone className="w-4 h-4 shrink-0 text-[#F4A340]" />
            <span>{announcementText}</span>
          </div>
        )}

        {/* Email verification notice for unverified Email/Password users */}
        {user && !emailVerified && (
          <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <MailCheck className="w-4 h-4 shrink-0" />
              <span>
                {tr(
                  lang,
                  'يرجى تأكيد بريدك الإلكتروني لتفعيل الحفظ الكامل وإرسال التقييمات والمشكلات.',
                  'Please verify your email to unlock saving meals, reviews, and issue reports.'
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resendVerification}
                className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold"
              >
                {tr(lang, 'إعادة الإرسال', 'Resend')}
              </button>
              <button
                type="button"
                onClick={refreshAuthUser}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-400/60 hover:bg-amber-100 dark:hover:bg-amber-900/40 font-semibold"
              >
                <RefreshCw className="w-3 h-3" />
                {tr(lang, 'تحديث', 'Refresh')}
              </button>
            </div>
          </div>
        )}

        {/* Page Body or Maintenance Mode */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-10">
          {isMaintenanceBlocked ? (
            <div className="min-h-[65vh] flex items-center justify-center">
              <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 p-8 text-center space-y-4">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-[#F4A340] flex items-center justify-center">
                  <Wrench className="w-7 h-7" />
                </div>
                <h1 className="text-xl font-bold">
                  {tr(lang, 'المنصة في وضع الصيانة مؤقتاً', 'Platform Temporarily Under Maintenance')}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {tr(
                    lang,
                    'نعمل على تحسين الخدمة وسنعود قريباً. شكراً لتفهمك.',
                    'We are performing quick updates and will be back shortly. Thank you for your patience.'
                  )}
                </p>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-[#14201A] h-full flex flex-col shadow-2xl z-10">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-emerald-950">
              <CalorieFastLogo lang={lang} size="sm" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {primaryNav.map(renderNavBtn)}
              <div className="my-2 border-t border-slate-100 dark:border-emerald-950" />
              {secondaryNav.map(renderNavBtn)}
              {isAdminUnlocked && (
                <>
                  <div className="my-2 border-t border-slate-100 dark:border-emerald-950" />
                  <button
                    type="button"
                    onClick={() => handleNav('/admin')}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold bg-amber-500/15 text-amber-800 dark:text-[#F4A340]"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{NAV_LABELS.admin[lang]}</span>
                  </button>
                </>
              )}
            </nav>
            <div className="p-3 border-t border-slate-100 dark:border-emerald-950 space-y-2">
              <PWAInstallButton lang={lang} variant="sidebar" />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-900"
                >
                  {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                  {theme === 'light' ? tr(lang, 'داكن', 'Dark') : tr(lang, 'فاتح', 'Light')}
                </button>
                <button
                  type="button"
                  onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-900"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {lang === 'ar' ? 'English' : 'العربية'}
                </button>
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={logout}
                  className="w-full py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  {tr(lang, 'تسجيل الخروج', 'Sign Out')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openAuthModal();
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#176B45] text-white text-xs font-semibold"
                >
                  {tr(lang, 'تسجيل الدخول', 'Sign In')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile 5-item Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-[#14201A]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-emerald-950 grid grid-cols-5 items-center px-1">
        {mobileBottomNav.map((item) => {
          const Icon = item.icon;
          const active = route === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors ${
                active
                  ? 'text-[#176B45] dark:text-[#55C98B] font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : ''}`} />
              <span className="text-[10px] truncate max-w-full px-1">
                {item.labelKey === 'home'
                  ? tr(lang, 'الرئيسية', 'Home')
                  : item.labelKey === 'scanner'
                  ? tr(lang, 'الماسح', 'Scan')
                  : item.labelKey === 'diary'
                  ? tr(lang, 'اليوميات', 'Diary')
                  : item.labelKey === 'statistics'
                  ? tr(lang, 'إحصاءات', 'Stats')
                  : tr(lang, 'حسابي', 'Profile')}
              </span>
            </button>
          );
        })}
      </nav>
      <OfflineBanner lang={lang} />
    </div>
  );
};

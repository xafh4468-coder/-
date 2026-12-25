import React, { useMemo } from 'react';
import {
  Camera,
  CalendarDays,
  Search,
  ChefHat,
  Scale,
  Star,
  AlertTriangle,
  Flame,
  MessageCircle,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../components/AppContext';
import { APP_IMAGES, CURATED_RECIPES } from '../shared/curatedRecipes';
import { todayISO, round0, round1 } from '../lib/nutrition';
import { BRAND, tr } from '../lib/i18n';

export const HomePage: React.FC = () => {
  const { lang, navigate, meals, foods, user, profile, openAuthModal } = useApp();

  const today = todayISO();
  const todayStats = useMemo(() => {
    const todays = meals.filter((m) => m.mealDate === today);
    return todays.reduce(
      (acc, m) => ({
        count: acc.count + 1,
        calories: round0(acc.calories + (m.calories || 0)),
        protein: round1(acc.protein + (m.protein || 0)),
        carbs: round1(acc.carbs + (m.carbs || 0)),
        fat: round1(acc.fat + (m.fat || 0)),
      }),
      { count: 0, calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [meals, today]);

  const recentMeals = meals.slice(0, 4);
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-[#17251D] text-white border border-emerald-950/50">
        <img
          src={APP_IMAGES.heroFlatlay}
          alt={tr(lang, 'أطباق صحية متنوعة', 'Fresh balanced meals')}
          className="absolute inset-0 w-full h-full object-cover opacity-40"
          referrerPolicy="no-referrer"
        />
        <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-2xl space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#55C98B]">
            {BRAND.nameEn} | {BRAND.nameAr}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold leading-tight">
            {lang === 'ar' ? BRAND.taglineAr : BRAND.taglineEn}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {tr(
              lang,
              'حلّل صور وجباتك بالذكاء الاصطناعي مع نطاق تقديري للوزن والسعرات، واقرأ الملصقات الغذائية والباركود، وتصفح قاعدة تضم أكثر من 105 أطعمة عربية وعالمية.',
              'Estimate meal nutrition from photos with realistic weight and calorie ranges, scan nutrition labels and barcodes, and explore 105+ regional and global foods.'
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/scanner')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold shadow-md transition-colors"
            >
              <Camera className="w-4 h-4" />
              {tr(lang, 'افتح الماسح الذكي', 'Open AI Scanner')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-sm font-semibold border border-white/20 transition-colors"
            >
              <Search className="w-4 h-4" />
              {tr(lang, 'ابحث في الأطعمة', 'Search Foods')}
            </button>
          </div>
        </div>
      </section>

      {/* Today Snapshot */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {user
              ? tr(lang, `ملخص اليوم — ${profile?.displayName || ''}`, `Today's Snapshot — ${profile?.displayName || ''}`)
              : tr(lang, 'ملخص التغذية اليومي', 'Daily Nutrition Snapshot')}
          </h2>
          <button
            type="button"
            onClick={() => (user ? navigate('/diary') : openAuthModal())}
            className="text-xs font-semibold text-[#176B45] dark:text-[#55C98B] inline-flex items-center gap-1 hover:underline"
          >
            {user ? tr(lang, 'سجل الوجبات', 'Open Diary') : tr(lang, 'سجّل الدخول للحفظ', 'Sign in to track')}
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{tr(lang, 'سعرات تقديرية', 'Est. Calories')}</span>
              <Flame className="w-4 h-4 text-[#F4A340]" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">{todayStats.calories}</div>
            <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
              {todayStats.count} {tr(lang, 'وجبات مسجلة اليوم', 'meals logged today')}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
            <div className="text-xs text-slate-500">{tr(lang, 'بروتين', 'Protein')}</div>
            <div className="text-2xl font-bold tabular-nums mt-2 text-[#176B45] dark:text-[#55C98B]">
              {todayStats.protein}g
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{tr(lang, 'تقديري', 'estimated')}</div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
            <div className="text-xs text-slate-500">{tr(lang, 'كربوهيدرات', 'Carbs')}</div>
            <div className="text-2xl font-bold tabular-nums mt-2 text-[#F4A340]">
              {todayStats.carbs}g
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{tr(lang, 'تقديري', 'estimated')}</div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
            <div className="text-xs text-slate-500">{tr(lang, 'دهون', 'Fat')}</div>
            <div className="text-2xl font-bold tabular-nums mt-2">{todayStats.fat}g</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{tr(lang, 'تقديري', 'estimated')}</div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { route: '/scanner' as const, icon: Camera, label: tr(lang, 'صوّر وجبتك', 'Scan Meal') },
          { route: '/search' as const, icon: Search, label: tr(lang, `قاعدة (${foods.length})`, `Foods (${foods.length})`) },
          { route: '/diary' as const, icon: CalendarDays, label: tr(lang, 'اليوميات', 'Meal Diary') },
          { route: '/compare' as const, icon: Scale, label: tr(lang, 'مقارنة', 'Compare') },
          { route: '/assistant' as const, icon: MessageCircle, label: tr(lang, 'المساعد', 'Assistant') },
          { route: '/recipes' as const, icon: ChefHat, label: tr(lang, 'الوصفات', 'Recipes') },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => navigate(item.route)}
              className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex flex-col items-center gap-2 hover:border-[#176B45]/50 dark:hover:border-[#55C98B]/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-[#176B45]/10 dark:bg-[#55C98B]/15 text-[#176B45] dark:text-[#55C98B] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-center">{item.label}</span>
            </button>
          );
        })}
      </section>

      {/* Recent Meals + Curated Recipes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">{tr(lang, 'أحدث الوجبات المسجلة', 'Recent Meals')}</h2>
            <button
              type="button"
              onClick={() => navigate('/diary')}
              className="text-xs font-semibold text-[#176B45] dark:text-[#55C98B] hover:underline"
            >
              {tr(lang, 'عرض الكل', 'View all')}
            </button>
          </div>
          {recentMeals.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 space-y-2">
              <p>{tr(lang, 'لم تسجل أي وجبة بعد.', 'No meals logged yet.')}</p>
              <button
                type="button"
                onClick={() => navigate('/scanner')}
                className="text-xs font-semibold text-[#176B45] dark:text-[#55C98B] hover:underline"
              >
                {tr(lang, 'ابدأ بتحليل أول وجبة ←', 'Analyze your first meal →')}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-emerald-950">
              {recentMeals.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{m.name}</div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {m.mealDate} • {m.totalWeightG}g
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="text-sm font-bold tabular-nums text-[#176B45] dark:text-[#55C98B]">
                      {round0(m.calories)} kcal
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      P {round0(m.protein)} • C {round0(m.carbs)} • F {round0(m.fat)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">{tr(lang, 'وصفات مميزة ومتوازنة', 'Featured Balanced Recipes')}</h2>
            <button
              type="button"
              onClick={() => navigate('/recipes')}
              className="text-xs font-semibold text-[#176B45] dark:text-[#55C98B] hover:underline"
            >
              {tr(lang, 'كل الوصفات', 'All recipes')}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CURATED_RECIPES.slice(0, 4).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => navigate('/recipes')}
                className="group rounded-xl overflow-hidden border border-slate-200/70 dark:border-emerald-950 text-start bg-[#F5F8F6] dark:bg-[#0C1410] hover:border-[#176B45]/50 transition-colors"
              >
                <div className="h-24 w-full overflow-hidden">
                  <img
                    src={r.imageUrl}
                    alt={lang === 'ar' ? r.titleAr : r.titleEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-bold line-clamp-1">
                    {lang === 'ar' ? r.titleAr : r.titleEn}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    {r.prepMinutes} {tr(lang, 'دقيقة', 'min')} • {r.servings} {tr(lang, 'حصص', 'servings')}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Reviews & Private Issues Callout */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => navigate('/reviews')}
          className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 flex items-center gap-4 text-start hover:border-[#F4A340]/60 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-[#F4A340]/15 text-[#F4A340] flex items-center justify-center shrink-0">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <div className="font-bold text-sm">{tr(lang, 'التقييمات العامة للجميع', 'Public Reviews')}</div>
            <div className="text-xs text-slate-500 mt-0.5">
              {tr(lang, 'اقرأ تجارب المستخدمين وشارك تقييمك بشفافية.', 'Read community reviews and share your rating.')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/issues')}
          className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 flex items-center gap-4 text-start hover:border-[#176B45]/50 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-[#176B45]/10 dark:bg-[#55C98B]/15 text-[#176B45] dark:text-[#55C98B] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="font-bold text-sm">{tr(lang, 'الإبلاغ عن مشكلة (سري للمدير)', 'Report Issue (Admin Only)')}</div>
            <div className="text-xs text-slate-500 mt-0.5">
              {tr(lang, 'أرسل أي خطأ أو اقتراح بسرية تامة ليراجعه المدير فقط.', 'Privately report bugs or AI accuracy issues to admins.')}
            </div>
          </div>
        </button>
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart3, Download, FileSpreadsheet } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { daysAgoISO, formatDateShort } from '../lib/dateUtils';
import { exportMealsCSV, exportMealsPDF, round0, round1 } from '../lib/nutrition';
import { tr } from '../lib/i18n';

export const StatisticsPage: React.FC = () => {
  const { lang, meals, user, openAuthModal } = useApp();
  const [range, setRange] = useState<7 | 30>(7);

  const filteredMeals = useMemo(() => {
    const start = daysAgoISO(range - 1);
    return meals.filter((m) => m.mealDate >= start);
  }, [meals, range]);

  const dailySeries = useMemo(() => {
    const map = new Map<string, number>();
    for (let i = range - 1; i >= 0; i--) {
      map.set(daysAgoISO(i), 0);
    }
    for (const m of filteredMeals) {
      map.set(m.mealDate, (map.get(m.mealDate) || 0) + (m.calories || 0));
    }
    return Array.from(map.entries()).map(([date, kcal]) => ({
      date: formatDateShort(date, lang),
      calories: round0(kcal),
    }));
  }, [filteredMeals, range, lang]);

  const summary = useMemo(() => {
    const totals = filteredMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: acc.protein + (m.protein || 0),
        carbs: acc.carbs + (m.carbs || 0),
        fat: acc.fat + (m.fat || 0),
        fiber: acc.fiber + (m.fiber || 0),
        sugar: acc.sugar + (m.sugar || 0),
        sodiumMg: acc.sodiumMg + (m.sodiumMg || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodiumMg: 0 }
    );
    return {
      ...totals,
      avgCalories: filteredMeals.length > 0 ? totals.calories / filteredMeals.length : 0,
    };
  }, [filteredMeals]);

  const macroData = [
    { name: tr(lang, 'بروتين', 'Protein'), value: round1(summary.protein), color: '#176B45' },
    { name: tr(lang, 'كارب', 'Carbs'), value: round1(summary.carbs), color: '#F4A340' },
    { name: tr(lang, 'دهون', 'Fat'), value: round1(summary.fat), color: '#55C98B' },
  ].filter((d) => d.value > 0);

  if (!user) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center space-y-4">
        <BarChart3 className="w-10 h-10 text-[#176B45] dark:text-[#55C98B] mx-auto" />
        <h1 className="text-xl font-bold">{tr(lang, 'الإحصائيات والتقارير', 'Statistics & Reports')}</h1>
        <button type="button" onClick={openAuthModal} className="px-6 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold">
          {tr(lang, 'تسجيل الدخول', 'Sign In')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tr(lang, 'الإحصائيات والتقارير الغذائية', 'Statistics & Reports')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{tr(lang, 'تحليل تقديري لوجباتك المسجلة مع تصدير CSV وPDF.', 'Estimated summary of your logged meals with CSV/PDF export.')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-white dark:bg-[#14201A] p-1 rounded-xl border border-slate-200 dark:border-emerald-950">
            <button
              type="button"
              onClick={() => setRange(7)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold ${range === 7 ? 'bg-[#176B45] text-white' : ''}`}
            >
              {tr(lang, '7 أيام', '7d')}
            </button>
            <button
              type="button"
              onClick={() => setRange(30)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold ${range === 30 ? 'bg-[#176B45] text-white' : ''}`}
            >
              {tr(lang, '30 يوماً', '30d')}
            </button>
          </div>
          <button
            type="button"
            onClick={() => exportMealsCSV(filteredMeals)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs font-semibold"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#176B45]" /> CSV
          </button>
          <button
            type="button"
            onClick={() =>
              exportMealsPDF(
                filteredMeals,
                {
                  periodLabel: `Last ${range} days`,
                  totalCalories: summary.calories,
                  avgCalories: summary.avgCalories,
                  totalProtein: summary.protein,
                  totalCarbs: summary.carbs,
                  totalFat: summary.fat,
                  totalFiber: summary.fiber,
                  totalSugar: summary.sugar,
                  totalSodium: summary.sodiumMg,
                },
                lang
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#176B45] text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'إجمالي الوجبات', 'Logged Meals')}</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{filteredMeals.length}</div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'إجمالي السعرات', 'Total Calories')}</div>
          <div className="text-2xl font-bold tabular-nums text-[#176B45] dark:text-[#55C98B] mt-1">
            {round0(summary.calories)}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'متوسط الوجبة', 'Avg / Meal')}</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{round0(summary.avgCalories)}</div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'إجمالي البروتين', 'Total Protein')}</div>
          <div className="text-2xl font-bold tabular-nums text-[#F4A340] mt-1">{round1(summary.protein)}g</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5">
          <h2 className="text-sm font-bold mb-4">{tr(lang, 'السعرات التقديرية اليومية', 'Daily Estimated Calories')}</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySeries}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="calories" fill="#176B45" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5">
          <h2 className="text-sm font-bold mb-4">{tr(lang, 'توزيع المغذيات الكبرى (جم)', 'Macro Split (g)')}</h2>
          {macroData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              {tr(lang, 'لا توجد بيانات بعد', 'No data yet')}
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={macroData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={3}>
                    {macroData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex justify-center gap-4 text-xs mt-2">
            {macroData.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name}: <strong className="tabular-nums">{d.value}g</strong>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

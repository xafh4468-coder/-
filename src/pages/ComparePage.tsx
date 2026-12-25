import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { scaleFoodPer100g } from '../shared/nutritionDatabase';
import { tr } from '../lib/i18n';

export const ComparePage: React.FC = () => {
  const { lang, foods } = useApp();
  const [foodAId, setFoodAId] = useState(foods[0]?.id || '');
  const [foodBId, setFoodBId] = useState(foods[1]?.id || '');
  const [weightA, setWeightA] = useState('150');
  const [weightB, setWeightB] = useState('150');

  const foodA = foods.find((f) => f.id === foodAId) || foods[0];
  const foodB = foods.find((f) => f.id === foodBId) || foods[1];

  const scaledA = foodA ? scaleFoodPer100g(foodA, Number(weightA) || 0) : null;
  const scaledB = foodB ? scaleFoodPer100g(foodB, Number(weightB) || 0) : null;

  const metrics: { key: 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'sugar' | 'sodiumMg'; label: string; unit: string }[] = [
    { key: 'calories', label: tr(lang, 'السعرات', 'Calories'), unit: 'kcal' },
    { key: 'protein', label: tr(lang, 'البروتين', 'Protein'), unit: 'g' },
    { key: 'carbs', label: tr(lang, 'الكربوهيدرات', 'Carbs'), unit: 'g' },
    { key: 'fat', label: tr(lang, 'الدهون', 'Fat'), unit: 'g' },
    { key: 'fiber', label: tr(lang, 'الألياف', 'Fiber'), unit: 'g' },
    { key: 'sugar', label: tr(lang, 'السكريات', 'Sugar'), unit: 'g' },
    { key: 'sodiumMg', label: tr(lang, 'الصوديوم', 'Sodium'), unit: 'mg' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Scale className="w-6 h-6 text-[#176B45] dark:text-[#55C98B]" />
          {tr(lang, 'مقارنة الأطعمة', 'Compare Foods')}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {tr(lang, 'قارن القيم الغذائية بين أي صنفين بأوزان قابلة للتعديل.', 'Compare estimated macros and micros side-by-side with custom weights.')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 space-y-3">
          <label className="block text-xs font-bold text-[#176B45] dark:text-[#55C98B]">
            {tr(lang, 'الطعام الأول', 'Food A')}
          </label>
          <select
            value={foodA?.id || ''}
            onChange={(e) => setFoodAId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
          >
            {foods.map((f) => (
              <option key={f.id} value={f.id}>
                {lang === 'ar' ? f.nameAr : f.nameEn}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={5000}
            value={weightA}
            onChange={(e) => setWeightA(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm tabular-nums"
          />
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 space-y-3">
          <label className="block text-xs font-bold text-[#F4A340]">
            {tr(lang, 'الطعام الثاني', 'Food B')}
          </label>
          <select
            value={foodB?.id || ''}
            onChange={(e) => setFoodBId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
          >
            {foods.map((f) => (
              <option key={f.id} value={f.id}>
                {lang === 'ar' ? f.nameAr : f.nameEn}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={5000}
            value={weightB}
            onChange={(e) => setWeightB(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm tabular-nums"
          />
        </div>
      </div>

      {scaledA && scaledB && (
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-4">
          {metrics.map((m) => {
            const valA = scaledA[m.key];
            const valB = scaledB[m.key];
            const maxVal = Math.max(valA, valB, 1);
            return (
              <div key={m.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                  <span className="text-[#176B45] dark:text-[#55C98B]">
                    {valA} {m.unit}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">{m.label}</span>
                  <span className="text-[#F4A340]">
                    {valB} {m.unit}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-2.5 rounded-full bg-[#F5F8F6] dark:bg-[#0C1410] flex justify-end overflow-hidden">
                    <div
                      className="h-full bg-[#176B45] dark:bg-[#55C98B] rounded-full"
                      style={{ width: `${(valA / maxVal) * 100}%` }}
                    />
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F5F8F6] dark:bg-[#0C1410] overflow-hidden">
                    <div
                      className="h-full bg-[#F4A340] rounded-full"
                      style={{ width: `${(valB / maxVal) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

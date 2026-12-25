import React, { useMemo, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Search, Plus, Loader2 } from 'lucide-react';
import { db, getAuthHeaders } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { FOOD_CATEGORIES, scaleFoodPer100g, searchFoods } from '../shared/nutritionDatabase';
import { getCategoryLabel, tr } from '../lib/i18n';
import { nowTimeHHMM, todayISO } from '../lib/nutrition';
import type { FoodItem } from '../shared/types';

export const SearchPage: React.FC = () => {
  const {
    lang,
    foods,
    user,
    emailVerified,
    isEligibleAdmin,
    unlockAdminByTrigger,
    navigate,
    openAuthModal,
    notify,
  } = useApp();

  const [queryText, setQueryText] = useState('');
  const [category, setCategory] = useState('all');
  const [checkingTrigger, setCheckingTrigger] = useState(false);
  const [activeFood, setActiveFood] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState('150');

  const results = useMemo(() => searchFoods(foods, queryText, category), [foods, queryText, category]);

  // Server-side hidden admin trigger verification (zero secrets in client code)
  const checkHiddenTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = queryText.trim();
    if (!q || !user || !isEligibleAdmin) return;
    setCheckingTrigger(true);
    try {
      const headers = await getAuthHeaders();
      const resp = await fetch('/api/admin/check-trigger', {
        method: 'POST',
        headers,
        body: JSON.stringify({ phrase: q }),
      });
      const data = await resp.json().catch(() => ({}));
      if (data.unlocked) {
        setQueryText('');
        unlockAdminByTrigger();
        navigate('/admin');
        notify('info', tr(lang, 'تم فتح بوابة المدير المحمية.', 'Protected admin gate unlocked.'));
      }
    } catch {
      // Silently remain a normal search
    } finally {
      setCheckingTrigger(false);
    }
  };

  const logFood = async (food: FoodItem, weightG: number) => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (!emailVerified) {
      notify('error', tr(lang, 'يرجى تأكيد بريدك الإلكتروني أولاً.', 'Please verify your email first.'));
      return;
    }
    const scaled = scaleFoodPer100g(food, weightG);
    try {
      await addDoc(collection(db, 'meals'), {
        userId: user.uid,
        name: (lang === 'ar' ? food.nameAr : food.nameEn).slice(0, 160),
        description: food.source,
        category: food.category,
        mealType: 'lunch',
        mealDate: todayISO(),
        mealTime: nowTimeHHMM(),
        sourceType: 'manual',
        confidenceLevel: 'manual',
        totalWeightG: scaled.weightG,
        calories: scaled.calories,
        protein: scaled.protein,
        carbs: scaled.carbs,
        fat: scaled.fat,
        fiber: scaled.fiber,
        sugar: scaled.sugar,
        sodiumMg: scaled.sodiumMg,
        ingredients: [],
        isFavorite: false,
        notes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveFood(null);
      notify('success', tr(lang, 'تمت إضافة الطعام إلى اليوميات.', 'Food logged to diary.'));
    } catch {
      notify('error', tr(lang, 'تعذر حفظ الوجبة.', 'Failed to log food.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {tr(lang, 'البحث وقاعدة بيانات الأطعمة', 'Search & Food Database')}
        </h1>
        <p className="text-sm text-slate-500 mt-1 tabular-nums">
          {foods.length} {tr(lang, 'طعام مرجعي عبر 12 تصنيفاً يشمل الأكلات المصرية والعالمية.', 'reference foods across 12 categories including Egyptian & global dishes.')}
        </p>
      </div>

      {/* Unified Search Bar */}
      <form onSubmit={checkHiddenTrigger} className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-4" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={tr(lang, 'ابحث بالاسم العربي أو الإنجليزي أو الباركود...', 'Search Arabic/English food name or barcode...')}
          className="w-full ps-12 pe-12 py-3.5 rounded-2xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
        />
        {checkingTrigger && (
          <Loader2 className="w-4 h-4 animate-spin text-[#176B45] absolute top-1/2 -translate-y-1/2 end-4" />
        )}
      </form>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            category === 'all'
              ? 'bg-[#176B45] text-white border-[#176B45]'
              : 'bg-white dark:bg-[#14201A] border-slate-200 dark:border-emerald-950 text-slate-600 dark:text-slate-300'
          }`}
        >
          {tr(lang, 'الكل', 'All')}
        </button>
        {FOOD_CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCategory(c.slug)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              category === c.slug
                ? 'bg-[#176B45] text-white border-[#176B45]'
                : 'bg-white dark:bg-[#14201A] border-slate-200 dark:border-emerald-950 text-slate-600 dark:text-slate-300'
            }`}
          >
            {lang === 'ar' ? c.nameAr : c.nameEn}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {results.map((food) => (
          <div
            key={food.id}
            className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sm">{lang === 'ar' ? food.nameAr : food.nameEn}</h3>
                <span className="text-xs font-bold text-[#176B45] dark:text-[#55C98B] tabular-nums shrink-0">
                  {food.caloriesPer100g} kcal/100g
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {getCategoryLabel(food.category, lang)} • {food.source}
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 text-[11px] tabular-nums">
                <div className="rounded-lg bg-[#F5F8F6] dark:bg-[#0C1410] p-2 text-center">
                  <div className="text-slate-400">{tr(lang, 'بروتين', 'P')}</div>
                  <div className="font-bold">{food.proteinPer100g}g</div>
                </div>
                <div className="rounded-lg bg-[#F5F8F6] dark:bg-[#0C1410] p-2 text-center">
                  <div className="text-slate-400">{tr(lang, 'كارب', 'C')}</div>
                  <div className="font-bold text-[#F4A340]">{food.carbsPer100g}g</div>
                </div>
                <div className="rounded-lg bg-[#F5F8F6] dark:bg-[#0C1410] p-2 text-center">
                  <div className="text-slate-400">{tr(lang, 'دهون', 'F')}</div>
                  <div className="font-bold">{food.fatPer100g}g</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveFood(food);
                setGrams(String(food.servingSizeG || 100));
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#176B45]/10 hover:bg-[#176B45] text-[#176B45] dark:text-[#55C98B] hover:text-white text-xs font-bold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {tr(lang, 'حساب وإضافة لليوميات', 'Scale & Add')}
            </button>
          </div>
        ))}
      </div>

      {/* Quick Add Modal */}
      {activeFood && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 p-5 space-y-4">
            <h3 className="font-bold">{lang === 'ar' ? activeFood.nameAr : activeFood.nameEn}</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'الوزن بالجرام', 'Weight (g)')}
              </label>
              <input
                type="number"
                min={1}
                max={5000}
                value={grams}
                onChange={(e) => setGrams(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
              />
            </div>
            {(() => {
              const s = scaleFoodPer100g(activeFood, Number(grams) || 0);
              return (
                <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] text-xs space-y-1 tabular-nums">
                  <div className="font-bold text-sm text-[#176B45] dark:text-[#55C98B]">{s.calories} kcal</div>
                  <div>
                    {tr(lang, 'بروتين', 'P')}: {s.protein}g • {tr(lang, 'كارب', 'C')}: {s.carbs}g • {tr(lang, 'دهون', 'F')}: {s.fat}g
                  </div>
                </div>
              );
            })()}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActiveFood(null)} className="px-4 py-2 text-sm">
                {tr(lang, 'إلغاء', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => logFood(activeFood, Number(grams) || 100)}
                className="px-5 py-2 rounded-xl bg-[#176B45] text-white text-sm font-bold"
              >
                {tr(lang, 'حفظ', 'Save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

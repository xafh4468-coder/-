import React, { useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { CalendarDays, Trash2, Heart, Plus } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { MEAL_TYPE_LABELS, tr } from '../lib/i18n';
import { round0, round1, todayISO } from '../lib/nutrition';
import type { MealRecord, MealType } from '../shared/types';

export const DiaryPage: React.FC = () => {
  const { lang, user, emailVerified, meals, openAuthModal, notify, navigate } = useApp();
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [mealTypeFilter, setMealTypeFilter] = useState<'all' | MealType>('all');

  const dayMeals = useMemo(() => {
    return meals.filter((m) => {
      if (selectedDate && m.mealDate !== selectedDate) return false;
      if (mealTypeFilter !== 'all' && m.mealType !== mealTypeFilter) return false;
      return true;
    });
  }, [meals, selectedDate, mealTypeFilter]);

  const totals = useMemo(() => {
    return dayMeals.reduce(
      (acc, m) => ({
        calories: round0(acc.calories + (m.calories || 0)),
        protein: round1(acc.protein + (m.protein || 0)),
        carbs: round1(acc.carbs + (m.carbs || 0)),
        fat: round1(acc.fat + (m.fat || 0)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [dayMeals]);

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'meals', id));
      notify('info', tr(lang, 'تم حذف الوجبة.', 'Meal removed.'));
    } catch {
      notify('error', tr(lang, 'تعذر حذف الوجبة.', 'Could not delete meal.'));
    }
  };

  const toggleFav = async (m: MealRecord) => {
    if (!m.id || !user || !emailVerified) return;
    const next = !m.isFavorite;
    try {
      await updateDoc(doc(db, 'meals', m.id), { isFavorite: next, updatedAt: serverTimestamp() });
      if (next) {
        await addDoc(collection(db, 'favorites'), {
          userId: user.uid,
          refType: 'meal',
          refId: m.id,
          name: m.name,
          calories: m.calories,
          protein: m.protein,
          carbs: m.carbs,
          fat: m.fat,
          weightG: m.totalWeightG,
          createdAt: serverTimestamp(),
        });
      }
      notify('success', next ? tr(lang, 'أُضيفت للمفضلة.', 'Added to favorites.') : tr(lang, 'أُزيلت من المفضلة.', 'Removed from favorites.'));
    } catch {
      notify('error', tr(lang, 'تعذر تحديث المفضلة.', 'Failed to update favorite.'));
    }
  };

  if (!user) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center space-y-4">
        <CalendarDays className="w-10 h-10 text-[#176B45] dark:text-[#55C98B] mx-auto" />
        <h1 className="text-xl font-bold">{tr(lang, 'سجل وجباتك اليومية', 'Your Meal Diary')}</h1>
        <p className="text-sm text-slate-500">
          {tr(lang, 'سجّل الدخول لحفظ واستعراض وجباتك اليومية في السحابة.', 'Sign in to log and review your daily meals.')}
        </p>
        <button
          type="button"
          onClick={openAuthModal}
          className="px-6 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold"
        >
          {tr(lang, 'تسجيل الدخول', 'Sign In')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tr(lang, 'سجل الوجبات اليومي', 'Meal Diary')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{tr(lang, 'تابع وجباتك حسب اليوم والفترة.', 'Track logged meals by date and meal slot.')}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/scanner')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold"
        >
          <Plus className="w-4 h-4" />
          {tr(lang, 'إضافة وجبة', 'Add Meal')}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-sm"
        />
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((mt) => (
            <button
              key={mt}
              type="button"
              onClick={() => setMealTypeFilter(mt)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                mealTypeFilter === mt
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : 'bg-white dark:bg-[#14201A] border-slate-200 dark:border-emerald-950 text-slate-600 dark:text-slate-300'
              }`}
            >
              {mt === 'all' ? tr(lang, 'الكل', 'All') : MEAL_TYPE_LABELS[mt][lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Totals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'إجمالي السعرات', 'Total Calories')}</div>
          <div className="text-2xl font-bold tabular-nums text-[#176B45] dark:text-[#55C98B] mt-1">
            {totals.calories}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'بروتين', 'Protein')}</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{totals.protein}g</div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'كربوهيدرات', 'Carbs')}</div>
          <div className="text-2xl font-bold tabular-nums text-[#F4A340] mt-1">{totals.carbs}g</div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4">
          <div className="text-xs text-slate-500">{tr(lang, 'دهون', 'Fat')}</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{totals.fat}g</div>
        </div>
      </div>

      {/* Meals List */}
      <div className="space-y-3">
        {dayMeals.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center text-sm text-slate-500">
            {tr(lang, 'لا توجد وجبات مسجلة لهذا اليوم والتصنيف.', 'No meals logged for this date and filter.')}
          </div>
        ) : (
          dayMeals.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-sm">{m.name}</h3>
                  {m.mealType && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#176B45]/10 text-[#176B45] dark:text-[#55C98B]">
                      {MEAL_TYPE_LABELS[m.mealType]?.[lang] || m.mealType}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                  {m.mealTime || '--:--'} • {m.totalWeightG}g • P {round1(m.protein)}g • C {round1(m.carbs)}g • F {round1(m.fat)}g
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-base font-bold tabular-nums text-[#176B45] dark:text-[#55C98B] me-2">
                  {round0(m.calories)} kcal
                </span>
                <button
                  type="button"
                  onClick={() => toggleFav(m)}
                  className={`p-2 rounded-xl border transition-colors ${
                    m.isFavorite
                      ? 'text-rose-500 border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900'
                      : 'text-slate-400 border-slate-200 dark:border-emerald-900'
                  }`}
                  aria-label="Favorite"
                >
                  <Heart className={`w-4 h-4 ${m.isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  className="p-2 rounded-xl border border-slate-200 dark:border-emerald-900 text-slate-400 hover:text-rose-600"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

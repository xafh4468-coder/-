import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { ChefHat, Clock, Plus, Trash2, Users } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { CURATED_RECIPES } from '../shared/curatedRecipes';
import { calculateIngredientTotals, round0, round1 } from '../lib/nutrition';
import { tr } from '../lib/i18n';
import type { RecipeItem } from '../shared/types';

export const RecipesUnifiedPage: React.FC = () => {
  const { lang, user, emailVerified, userRecipes, openAuthModal, notify } = useApp();
  const [adminRecipes, setAdminRecipes] = useState<RecipeItem[]>([]);
  const [tab, setTab] = useState<'curated' | 'mine'>('curated');
  const [servingScale, setServingScale] = useState<Record<string, number>>({});

  // Custom user recipe form
  const [title, setTitle] = useState('');
  const [servings, setServings] = useState('2');
  const [prepMinutes, setPrepMinutes] = useState('20');
  const [caloriesPerServing, setCaloriesPerServing] = useState('350');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'recipes'), where('published', '==', true), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setAdminRecipes(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RecipeItem, 'id'>) })));
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const allCurated = [...CURATED_RECIPES, ...adminRecipes];

  const handleCreateRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    if (!emailVerified) {
      notify('error', tr(lang, 'يرجى تأكيد بريدك الإلكتروني أولاً.', 'Verify your email first.'));
      return;
    }
    if (!title.trim()) return;
    try {
      await addDoc(collection(db, 'user_recipes'), {
        userId: user.uid,
        title: title.trim().slice(0, 140),
        category: 'custom',
        notes: notes.trim().slice(0, 800),
        servings: Math.max(1, Number(servings) || 1),
        prepMinutes: Math.max(1, Number(prepMinutes) || 15),
        ingredients: [],
        caloriesPerServing: Math.max(0, Number(caloriesPerServing) || 0),
        proteinPerServing: 0,
        carbsPerServing: 0,
        fatPerServing: 0,
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setNotes('');
      notify('success', tr(lang, 'تم حفظ وصفتك الخاصة.', 'Custom recipe saved.'));
    } catch {
      notify('error', tr(lang, 'تعذر حفظ الوصفة.', 'Failed to save recipe.'));
    }
  };

  const handleDeleteMine = async (id?: string) => {
    if (!id) return;
    await deleteDoc(doc(db, 'user_recipes', id)).catch(() => {});
    notify('info', tr(lang, 'تم حذف الوصفة.', 'Recipe deleted.'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-[#176B45] dark:text-[#55C98B]" />
            {tr(lang, 'الوصفات الصحية وحاسبة الحصص', 'Recipes & Serving Scaler')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {tr(lang, 'وصفات عربية وعالمية متوازنة مع إمكانية تعديل عدد الحصص.', 'Balanced regional and global recipes with live serving scaling.')}
          </p>
        </div>
        <div className="flex gap-1.5 bg-white dark:bg-[#14201A] p-1 rounded-xl border border-slate-200 dark:border-emerald-950">
          <button
            type="button"
            onClick={() => setTab('curated')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'curated' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {tr(lang, 'وصفات المنصة', 'Curated')}
          </button>
          <button
            type="button"
            onClick={() => setTab('mine')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'mine' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {tr(lang, `وصفاتي (${userRecipes.length})`, `My Recipes (${userRecipes.length})`)}
          </button>
        </div>
      </div>

      {tab === 'curated' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {allCurated.map((r) => {
            const totals = calculateIngredientTotals(r.ingredients || []);
            const currentServings = servingScale[r.id || r.titleEn] ?? r.servings;
            const perServingCal = r.servings > 0 ? totals.calories / r.servings : totals.calories;
            const perServingP = r.servings > 0 ? totals.protein / r.servings : totals.protein;
            const perServingC = r.servings > 0 ? totals.carbs / r.servings : totals.carbs;
            const perServingF = r.servings > 0 ? totals.fat / r.servings : totals.fat;
            const scaleRatio = r.servings > 0 ? currentServings / r.servings : 1;

            return (
              <article
                key={r.id || r.titleEn}
                className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 overflow-hidden flex flex-col"
              >
                {r.imageUrl && (
                  <img
                    src={r.imageUrl}
                    alt={lang === 'ar' ? r.titleAr : r.titleEn}
                    className="h-44 w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="p-5 space-y-3 flex-1">
                  <div>
                    <h2 className="text-base font-bold">{lang === 'ar' ? r.titleAr : r.titleEn}</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {lang === 'ar' ? r.descriptionAr : r.descriptionEn}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" /> {r.prepMinutes} {tr(lang, 'دقيقة', 'min')}
                    </span>
                    <label className="inline-flex items-center gap-2">
                      <Users className="w-3.5 h-3.5" />
                      <span>{tr(lang, 'الحصص:', 'Servings:')}</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={currentServings}
                        onChange={(e) =>
                          setServingScale((prev) => ({
                            ...prev,
                            [r.id || r.titleEn]: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="w-14 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-center tabular-nums"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs tabular-nums">
                    <div className="p-2 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
                      <div className="text-[10px] text-slate-400">{tr(lang, 'للحصة', '/serv')}</div>
                      <div className="font-bold text-[#176B45] dark:text-[#55C98B]">{round0(perServingCal)}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
                      <div className="text-[10px] text-slate-400">P</div>
                      <div className="font-bold">{round1(perServingP)}g</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
                      <div className="text-[10px] text-slate-400">C</div>
                      <div className="font-bold text-[#F4A340]">{round1(perServingC)}g</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
                      <div className="text-[10px] text-slate-400">F</div>
                      <div className="font-bold">{round1(perServingF)}g</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 pt-1 tabular-nums">
                    {tr(lang, `إجمالي ${currentServings} حصص: `, `Total (${currentServings} serv): `)}
                    <strong className="text-[#17251D] dark:text-[#EBF3EE]">
                      {round0(totals.calories * scaleRatio)} kcal
                    </strong>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateRecipe}
            className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-3"
          >
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#176B45]" />
              {tr(lang, 'إضافة وصفة خاصة جديدة', 'Add Private Custom Recipe')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tr(lang, 'اسم الوصفة...', 'Recipe title...')}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
              />
              <input
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                placeholder={tr(lang, 'الحصص', 'Servings')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
              />
              <input
                type="number"
                min={0}
                value={caloriesPerServing}
                onChange={(e) => setCaloriesPerServing(e.target.value)}
                placeholder={tr(lang, 'سعرات تقديرية/حصة', 'Est kcal/serv')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="number"
                min={1}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(e.target.value)}
                placeholder={tr(lang, 'دقائق التحضير', 'Prep min')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tr(lang, 'مكونات أو خطوات مختصرة...', 'Quick ingredients or notes...')}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#176B45] text-white text-sm font-semibold">
                {tr(lang, 'حفظ الوصفة', 'Save Recipe')}
              </button>
            </div>
          </form>

          {userRecipes.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-8 text-center text-sm text-slate-500">
              {tr(lang, 'لم تضف وصفات خاصة بعد.', 'No private recipes created yet.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {userRecipes.map((ur) => (
                <div
                  key={ur.id}
                  className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-sm">{ur.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {ur.servings} {tr(lang, 'حصص', 'serv')} • {ur.prepMinutes} {tr(lang, 'دقيقة', 'min')} • {round0(ur.caloriesPerServing || 0)} kcal
                    </p>
                    {ur.notes && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">{ur.notes}</p>}
                  </div>
                  <button type="button" onClick={() => handleDeleteMine(ur.id)} className="p-2 text-slate-400 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

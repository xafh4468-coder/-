import React, { useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Database, Trash2, Check, X, Plus } from 'lucide-react';
import { db } from '../../lib/firebase';
import { BUILT_IN_FOODS, FOOD_CATEGORIES } from '../../shared/nutritionDatabase';
import { tr } from '../../lib/i18n';
import { logAdminAction } from './adminUtils';
import type { CorrectionItem, FoodItem, Language, RecipeItem } from '../../shared/types';

interface AdminCatalogTabsProps {
  lang: Language;
  adminUid: string;
  adminEmail: string;
  tab: 'foods' | 'recipes' | 'corrections';
  firestoreFoods: FoodItem[];
  recipes: RecipeItem[];
  corrections: CorrectionItem[];
  notify: (t: 'success' | 'error' | 'info', msg: string) => void;
}

export const AdminCatalogTabs: React.FC<AdminCatalogTabsProps> = ({
  lang,
  adminUid,
  adminEmail,
  tab,
  firestoreFoods,
  recipes,
  corrections,
  notify,
}) => {
  const [seeding, setSeeding] = useState(false);
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState('egyptian');
  const [kcal, setKcal] = useState('150');
  const [protein, setProtein] = useState('5');
  const [carbs, setCarbs] = useState('20');
  const [fat, setFat] = useState('4');

  const seedBuiltInFoods = async () => {
    setSeeding(true);
    try {
      for (const c of FOOD_CATEGORIES) {
        await setDoc(doc(db, 'food_categories', c.slug), c, { merge: true });
      }
      // Seed first 20 sample items or full catalog in small chunks
      const sample = BUILT_IN_FOODS.slice(0, 25);
      for (const f of sample) {
        await setDoc(
          doc(db, 'food_items', f.id || f.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
          {
            nameAr: f.nameAr,
            nameEn: f.nameEn,
            category: f.category,
            servingSizeG: f.servingSizeG,
            caloriesPer100g: f.caloriesPer100g,
            proteinPer100g: f.proteinPer100g,
            carbsPer100g: f.carbsPer100g,
            fatPer100g: f.fatPer100g,
            fiberPer100g: f.fiberPer100g,
            sugarPer100g: f.sugarPer100g,
            sodiumMgPer100g: f.sodiumMgPer100g,
            source: f.source,
            published: true,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      }
      await logAdminAction(adminUid, adminEmail, 'seed_foods', 'food_items', 'batch', `Seeded ${sample.length} foods + ${FOOD_CATEGORIES.length} categories`);
      notify('success', tr(lang, `تم رفع ${sample.length} صنفاً و${FOOD_CATEGORIES.length} تصنيفاً إلى Firestore.`, `Synced ${sample.length} foods & ${FOOD_CATEGORIES.length} categories.`));
    } catch {
      notify('error', tr(lang, 'تعذر مزامنة قاعدة الأطعمة.', 'Failed to seed foods.'));
    } finally {
      setSeeding(false);
    }
  };

  const addFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() || !nameEn.trim()) return;
    try {
      const ref = await addDoc(collection(db, 'food_items'), {
        nameAr: nameAr.trim().slice(0, 140),
        nameEn: nameEn.trim().slice(0, 140),
        category,
        servingSizeG: 100,
        caloriesPer100g: Math.max(0, Number(kcal) || 0),
        proteinPer100g: Math.max(0, Number(protein) || 0),
        carbsPer100g: Math.max(0, Number(carbs) || 0),
        fatPer100g: Math.max(0, Number(fat) || 0),
        fiberPer100g: 0,
        sugarPer100g: 0,
        sodiumMgPer100g: 0,
        source: 'Admin Verified Entry',
        published: true,
        updatedAt: new Date().toISOString(),
      });
      await logAdminAction(adminUid, adminEmail, 'create_food', 'food_items', ref.id, nameEn);
      setNameAr('');
      setNameEn('');
      notify('success', tr(lang, 'تمت إضافة الطعام.', 'Food added.'));
    } catch {
      notify('error', tr(lang, 'تعذر إضافة الطعام.', 'Failed to add food.'));
    }
  };

  const deleteFood = async (id?: string) => {
    if (!id) return;
    await deleteDoc(doc(db, 'food_items', id)).catch(() => {});
    await logAdminAction(adminUid, adminEmail, 'delete_food', 'food_items', id);
    notify('info', tr(lang, 'تم حذف الطعام.', 'Food deleted.'));
  };

  const updateCorrection = async (id: string | undefined, status: 'approved' | 'rejected') => {
    if (!id) return;
    try {
      await updateDoc(doc(db, 'corrections', id), { status, updatedAt: serverTimestamp() });
      await logAdminAction(adminUid, adminEmail, `correction_${status}`, 'corrections', id);
      notify('success', tr(lang, 'تم تحديث حالة التصحيح.', 'Correction status updated.'));
    } catch {
      notify('error', tr(lang, 'تعذر تحديث التصحيح.', 'Failed to update correction.'));
    }
  };

  if (tab === 'foods') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            {tr(lang, `الأطعمة المضافة في Firestore: ${firestoreFoods.length}`, `Firestore foods: ${firestoreFoods.length}`)}
          </p>
          <button
            type="button"
            disabled={seeding}
            onClick={seedBuiltInFoods}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-xs font-bold disabled:opacity-60"
          >
            <Database className="w-4 h-4" />
            {seeding ? tr(lang, 'جارٍ الرفع...', 'Seeding...') : tr(lang, 'مزامنة تصنيفات وأطعمة البداية', 'Seed Categories & Foods')}
          </button>
        </div>

        <form onSubmit={addFood} className="rounded-2xl bg-[#F5F8F6] dark:bg-[#0C1410] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder={tr(lang, 'الاسم بالعربي', 'Arabic Name')} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs" />
          <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="English Name" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs">
            {FOOD_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>
            ))}
          </select>
          <input type="number" value={kcal} onChange={(e) => setKcal(e.target.value)} placeholder="kcal/100g" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs" />
          <input type="number" step="0.1" value={protein} onChange={(e) => setProtein(e.target.value)} placeholder="Protein g" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs" />
          <input type="number" step="0.1" value={carbs} onChange={(e) => setCarbs(e.target.value)} placeholder="Carbs g" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs" />
          <input type="number" step="0.1" value={fat} onChange={(e) => setFat(e.target.value)} placeholder="Fat g" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#176B45] text-white text-xs font-bold py-2">
            <Plus className="w-4 h-4" /> {tr(lang, 'إضافة', 'Add Food')}
          </button>
        </form>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {firestoreFoods.map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-emerald-950 bg-white dark:bg-[#14201A] text-xs">
              <div>
                <div className="font-bold">{f.nameAr} — {f.nameEn}</div>
                <div className="text-slate-500 tabular-nums">{f.category} • {f.caloriesPer100g} kcal/100g</div>
              </div>
              <button type="button" onClick={() => deleteFood(f.id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'recipes') {
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-500">
          {tr(lang, `وصفات المدير في Firestore: ${recipes.length}`, `Firestore recipes: ${recipes.length}`)}
        </p>
        {recipes.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">{tr(lang, 'الوصفات المنسقة المدمجة معروضة بالفعل للمستخدمين.', 'Built-in curated recipes are live for all users.')}</p>
        ) : (
          recipes.map((r) => (
            <div key={r.id} className="p-3 rounded-xl border border-slate-200 dark:border-emerald-950 flex justify-between items-center text-xs">
              <div>
                <div className="font-bold">{r.titleAr} | {r.titleEn}</div>
                <div className="text-slate-500">{r.servings} serv • {r.prepMinutes} min</div>
              </div>
              <button type="button" onClick={() => r.id && deleteDoc(doc(db, 'recipes', r.id))} className="p-1.5 text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    );
  }

  // corrections tab
  return (
    <div className="space-y-3">
      {corrections.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">{tr(lang, 'لا توجد طلبات تصحيح للتحليل حالياً.', 'No pending AI corrections.')}</p>
      ) : (
        corrections.map((c) => (
          <div key={c.id} className="p-4 rounded-2xl border border-slate-200 dark:border-emerald-950 bg-[#F5F8F6] dark:bg-[#0C1410] space-y-2 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-bold text-sm">{c.originalName} → {c.correctedName} ({c.correctedWeightG}g)</span>
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#14201A] font-semibold uppercase">{c.status}</span>
            </div>
            {c.reason && <p className="text-slate-600 dark:text-slate-300">{c.reason}</p>}
            {c.status === 'pending' && (
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => updateCorrection(c.id, 'approved')} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#176B45] text-white font-semibold">
                  <Check className="w-3.5 h-3.5" /> {tr(lang, 'اعتماد', 'Approve')}
                </button>
                <button type="button" onClick={() => updateCorrection(c.id, 'rejected')} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold">
                  <X className="w-3.5 h-3.5" /> {tr(lang, 'رفض', 'Reject')}
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

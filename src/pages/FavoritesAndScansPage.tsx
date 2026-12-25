import React, { useState } from 'react';
import { deleteDoc, doc } from 'firebase/firestore';
import { Heart, History, Trash2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { formatTimestamp } from '../lib/dateUtils';
import { tr } from '../lib/i18n';
import { round0 } from '../lib/nutrition';

export const FavoritesAndScansPage: React.FC = () => {
  const { lang, user, favorites, scanHistory, openAuthModal, notify } = useApp();
  const [tab, setTab] = useState<'favorites' | 'history'>('favorites');

  const removeFav = async (id?: string) => {
    if (!id) return;
    await deleteDoc(doc(db, 'favorites', id)).catch(() => {});
    notify('info', tr(lang, 'تمت الإزالة من المفضلة.', 'Removed from favorites.'));
  };

  const removeScan = async (id?: string) => {
    if (!id) return;
    await deleteDoc(doc(db, 'scan_history', id)).catch(() => {});
    notify('info', tr(lang, 'تم حذف السجل.', 'Scan entry removed.'));
  };

  if (!user) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center space-y-4">
        <Heart className="w-10 h-10 text-[#176B45] dark:text-[#55C98B] mx-auto" />
        <h1 className="text-xl font-bold">{tr(lang, 'المفضلة وسجل التحليلات', 'Favorites & Scan History')}</h1>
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
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 w-fit">
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'favorites' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Heart className="w-4 h-4" />
          {tr(lang, `المفضلة (${favorites.length})`, `Favorites (${favorites.length})`)}
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'history' ? 'bg-[#176B45] text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <History className="w-4 h-4" />
          {tr(lang, `سجل المسح (${scanHistory.length})`, `Scan History (${scanHistory.length})`)}
        </button>
      </div>

      {tab === 'favorites' ? (
        favorites.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center text-sm text-slate-500">
            {tr(lang, 'لا توجد عناصر مفضلة بعد.', 'No favorite items saved yet.')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{fav.name}</div>
                  <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                    {round0(fav.calories)} kcal • {fav.weightG || 100}g
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFav(fav.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600"
                  aria-label="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )
      ) : scanHistory.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center text-sm text-slate-500">
          {tr(lang, 'لا توجد عمليات مسح سابقة.', 'No previous scans yet.')}
        </div>
      ) : (
        <div className="space-y-2.5">
          {scanHistory.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{s.name}</div>
                <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                  {s.mode.toUpperCase()} • {round0(s.calories)} kcal • {formatTimestamp(s.createdAt, lang)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeScan(s.id)}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600"
                aria-label="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

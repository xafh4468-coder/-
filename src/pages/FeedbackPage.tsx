import React, { useState } from 'react';
import { Star, AlertTriangle } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { tr } from '../lib/i18n';
import { ReviewsPage } from './ReviewsPage';
import { IssuesPage } from './IssuesPage';

export const FeedbackPage: React.FC = () => {
  const { lang } = useApp();
  const [tab, setTab] = useState<'reviews' | 'issues'>('reviews');

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 w-fit">
        <button
          type="button"
          onClick={() => setTab('reviews')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            tab === 'reviews'
              ? 'bg-[#176B45] text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
          }`}
        >
          <Star className="w-4 h-4" />
          {tr(lang, 'التقييمات (للجميع)', 'Public Reviews')}
        </button>
        <button
          type="button"
          onClick={() => setTab('issues')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            tab === 'issues'
              ? 'bg-[#176B45] text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          {tr(lang, 'المشكلات (للمدير فقط)', 'Issues (Admin Only)')}
        </button>
      </div>

      {tab === 'reviews' ? <ReviewsPage /> : <IssuesPage />}
    </div>
  );
};

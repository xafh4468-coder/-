import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { AlertTriangle, Lock, Send, CheckCircle2, Clock, Star } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { formatTimestamp } from '../lib/dateUtils';
import { tr } from '../lib/i18n';
import type { IssueCategory, IssueItem, IssueSeverity, IssueStatus } from '../shared/types';

export const IssuesPage: React.FC = () => {
  const { lang, user, emailVerified, profile, openAuthModal, notify, navigate } = useApp();
  const [myIssues, setMyIssues] = useState<IssueItem[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('bug');
  const [severity, setSeverity] = useState<IssueSeverity>('medium');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      setMyIssues([]);
      return;
    }
    const q = query(collection(db, 'issues'), where('userId', '==', user.uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<IssueItem, 'id'>),
        }));
        setMyIssues(list);
      },
      () => {}
    );
    return () => unsub();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    if (!emailVerified) {
      notify('error', tr(lang, 'يرجى تأكيد بريدك الإلكتروني أولاً.', 'Please verify your email first.'));
      return;
    }
    if (title.trim().length < 3 || description.trim().length < 5) {
      notify('error', tr(lang, 'يرجى كتابة عنوان ووصف واضح للمشكلة.', 'Please provide a clear title and description.'));
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'issues'), {
        userId: user.uid,
        userEmail: (user.email || '').slice(0, 200),
        userName: (profile?.displayName || user.displayName || user.email?.split('@')[0] || 'User').slice(0, 100),
        title: title.trim().slice(0, 180),
        category,
        severity,
        description: description.trim().slice(0, 2500),
        status: 'open',
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setDescription('');
      setSeverity('medium');
      notify(
        'success',
        tr(
          lang,
          'تم إرسال البلاغ بسرية. سيراجعه المدير فقط.',
          'Issue submitted privately. Only administrators can view it.'
        )
      );
    } catch {
      notify('error', tr(lang, 'تعذر إرسال البلاغ الآن.', 'Failed to submit issue.'));
    } finally {
      setSubmitting(false);
    }
  };

  const statusLabel = (s: IssueStatus) => {
    if (s === 'resolved') return { ar: 'تم الحل', en: 'Resolved', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' };
    if (s === 'in_progress') return { ar: 'قيد المراجعة', en: 'In Progress', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' };
    if (s === 'closed') return { ar: 'مغلق', en: 'Closed', cls: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };
    return { ar: 'مفتوح', en: 'Open', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17251D] dark:text-[#EBF3EE] flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-[#F4A340]" />
            {tr(lang, 'الإبلاغ عن مشكلة (خاص)', 'Report an Issue (Private)')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#176B45] dark:text-[#55C98B]" />
            {tr(
              lang,
              'البلاغات سرية تماماً — لا يراها إلا أنت ومدير التطبيق فقط.',
              'Reports are strictly private — visible only to you and the app administrator.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/reviews')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] hover:bg-slate-50 dark:hover:bg-white/5"
        >
          <Star className="w-4 h-4 text-[#F4A340]" />
          {tr(lang, 'التقييمات العامة', 'Public Reviews')}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 sm:p-6 space-y-4"
      >
        <h2 className="text-base font-bold">{tr(lang, 'تفاصيل المشكلة', 'Issue Details')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {tr(lang, 'نوع المشكلة', 'Category')}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as IssueCategory)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            >
              <option value="bug">{tr(lang, 'خطأ تقني / تعطل', 'Technical Bug')}</option>
              <option value="ai_accuracy">{tr(lang, 'دقة تحليل الذكاء الاصطناعي', 'AI Accuracy')}</option>
              <option value="ui">{tr(lang, 'مشكلة في التصميم / العرض', 'UI / Display')}</option>
              <option value="account">{tr(lang, 'الحساب وتسجيل الدخول', 'Account & Login')}</option>
              <option value="performance">{tr(lang, 'بطء في الأداء', 'Performance')}</option>
              <option value="other">{tr(lang, 'أخرى', 'Other')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {tr(lang, 'درجة الأهمية', 'Severity')}
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as IssueSeverity)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            >
              <option value="low">{tr(lang, 'منخفضة', 'Low')}</option>
              <option value="medium">{tr(lang, 'متوسطة', 'Medium')}</option>
              <option value="high">{tr(lang, 'مرتفعة', 'High')}</option>
              <option value="critical">{tr(lang, 'حرجة', 'Critical')}</option>
            </select>
          </div>
        </div>

        <input
          type="text"
          maxLength={180}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tr(lang, 'عنوان مختصر للمشكلة...', 'Short summary of the issue...')}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
        />
        <textarea
          rows={4}
          maxLength={2500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={tr(
            lang,
            'اشرح خطوات حدوث المشكلة لنتمكن من حلها بسرعة...',
            'Describe what happened and how to reproduce it...'
          )}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
          >
            <Send className="w-4 h-4" />
            {user ? tr(lang, 'إرسال البلاغ للمدير', 'Submit Private Issue') : tr(lang, 'سجّل الدخول للإبلاغ', 'Sign In to Report')}
          </button>
        </div>
      </form>

      {/* User's own issues */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-[#17251D] dark:text-[#EBF3EE]">
          {tr(lang, 'بلاغاتي الخاصة', 'My Submitted Issues')}
        </h2>
        {!user ? (
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-8 text-center text-sm text-slate-500">
            {tr(lang, 'سجّل الدخول لمتابعة حالة بلاغاتك الخاصة.', 'Sign in to track your private issue reports.')}
          </div>
        ) : myIssues.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-8 text-center text-sm text-slate-500">
            {tr(lang, 'لم تقم بإرسال أي بلاغات حتى الآن.', 'You have not reported any issues yet.')}
          </div>
        ) : (
          myIssues.map((issue) => {
            const st = statusLabel(issue.status);
            return (
              <div
                key={issue.id}
                className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-[#17251D] dark:text-[#EBF3EE]">{issue.title}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.cls}`}>
                    {tr(lang, st.ar, st.en)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {issue.description}
                </p>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    {issue.status === 'resolved' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#176B45]" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {formatTimestamp(issue.createdAt, lang)}
                  </span>
                  <span className="uppercase">{issue.severity}</span>
                </div>
                {issue.adminNote && (
                  <div className="mt-2 p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] border border-[#55C98B]/30 text-xs">
                    <span className="font-bold text-[#176B45] dark:text-[#55C98B]">
                      {tr(lang, 'رد المدير: ', 'Admin Response: ')}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">{issue.adminNote}</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

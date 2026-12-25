import React, { useEffect, useMemo, useState } from 'react';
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
import { Star, Trash2, Send, MessageSquareQuote, AlertTriangle } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { formatTimestamp } from '../lib/dateUtils';
import { tr } from '../lib/i18n';
import type { ReviewItem } from '../shared/types';

export const ReviewsPage: React.FC = () => {
  const { lang, user, emailVerified, profile, isEligibleAdmin, openAuthModal, notify, navigate } = useApp();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'reviews'), where('published', '==', true), limit(80));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ReviewItem, 'id'>),
        }));
        list.sort((a, b) => {
          const at = a.createdAt && typeof a.createdAt === 'object' && 'seconds' in a.createdAt ? Number((a.createdAt as { seconds: number }).seconds) : 0;
          const bt = b.createdAt && typeof b.createdAt === 'object' && 'seconds' in b.createdAt ? Number((b.createdAt as { seconds: number }).seconds) : 0;
          return bt - at;
        });
        setReviews(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const stats = useMemo(() => {
    if (reviews.length === 0) return { avg: 0, counts: [0, 0, 0, 0, 0] };
    const counts = [0, 0, 0, 0, 0];
    let sum = 0;
    for (const r of reviews) {
      const s = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[s - 1] += 1;
      sum += s;
    }
    return { avg: Math.round((sum / reviews.length) * 10) / 10, counts };
  }, [reviews]);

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
    if (title.trim().length < 2 || comment.trim().length < 5) {
      notify('error', tr(lang, 'اكتب عنواناً وتعليقاً واضحاً.', 'Please enter a valid title and comment.'));
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        userName: (profile?.displayName || user.displayName || user.email?.split('@')[0] || 'User').slice(0, 100),
        rating,
        title: title.trim().slice(0, 140),
        comment: comment.trim().slice(0, 1500),
        published: true,
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setComment('');
      setRating(5);
      notify('success', tr(lang, 'شكراً لك! تم نشر تقييمك للجميع.', 'Thank you! Your review is now public.'));
    } catch {
      notify('error', tr(lang, 'تعذر نشر التقييم الآن.', 'Unable to post review right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'reviews', id));
      notify('info', tr(lang, 'تم حذف التقييم.', 'Review removed.'));
    } catch {
      notify('error', tr(lang, 'تعذر حذف التقييم.', 'Failed to delete review.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17251D] dark:text-[#EBF3EE]">
            {tr(lang, 'التقييمات العامة', 'Public Reviews')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {tr(
              lang,
              'آراء وتجارب جميع مستخدمي كالوري فاست — مرئية للجميع بشفافية كاملة.',
              'Transparent community ratings and reviews visible to everyone.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/issues')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] hover:bg-slate-50 dark:hover:bg-white/5"
        >
          <AlertTriangle className="w-4 h-4 text-[#F4A340]" />
          {tr(lang, 'هل لديك مشكلة؟ أبلغ عنها بسرية', 'Report a private issue')}
        </button>
      </div>

      {/* Rating Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-6 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-bold tabular-nums text-[#17251D] dark:text-[#EBF3EE]">
            {stats.avg > 0 ? stats.avg.toFixed(1) : '—'}
          </span>
          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 ${
                  n <= Math.round(stats.avg)
                    ? 'fill-[#F4A340] text-[#F4A340]'
                    : 'text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {reviews.length} {tr(lang, 'تقييم منشور', 'published reviews')}
          </span>
        </div>

        <div className="md:col-span-2 rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-6 space-y-2.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = stats.counts[star - 1];
            const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-semibold tabular-nums flex items-center gap-1">
                  {star} <Star className="w-3 h-3 fill-[#F4A340] text-[#F4A340]" />
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-[#F5F8F6] dark:bg-[#0C1410] overflow-hidden">
                  <div
                    className="h-full bg-[#176B45] dark:bg-[#55C98B] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-end tabular-nums text-slate-500">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write Review Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">{tr(lang, 'أضف تقييمك للتطبيق', 'Share Your Review')}</h2>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className="p-1"
                aria-label={`${n} stars`}
              >
                <Star
                  className={`w-6 h-6 transition-transform hover:scale-110 ${
                    n <= rating ? 'fill-[#F4A340] text-[#F4A340]' : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          maxLength={140}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tr(lang, 'عنوان قصير لتجربتك...', 'Short review headline...')}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
        />
        <textarea
          rows={3}
          maxLength={1500}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={tr(
            lang,
            'شاركنا رأيك في دقة التحليل وسهولة الاستخدام...',
            'Share what you liked or what could be improved...'
          )}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {tr(lang, 'سيظهر تقييمك لجميع المستخدمين.', 'Your review will be visible to all users.')}
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
          >
            <Send className="w-4 h-4" />
            {user ? tr(lang, 'نشر التقييم', 'Post Review') : tr(lang, 'سجّل الدخول للنشر', 'Sign In to Post')}
          </button>
        </div>
      </form>

      {/* Reviews List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center text-sm text-slate-500">
            {tr(lang, 'جارٍ تحميل التقييمات...', 'Loading reviews...')}
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center space-y-2">
            <MessageSquareQuote className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {tr(lang, 'لا توجد تقييمات بعد. كن أول من يشارك رأيه!', 'No reviews yet. Be the first to share your experience!')}
            </p>
          </div>
        ) : (
          reviews.map((r) => {
            const canDelete = Boolean(user && (user.uid === r.userId || isEligibleAdmin));
            return (
              <div
                key={r.id}
                className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[#17251D] dark:text-[#EBF3EE]">
                        {r.userName}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              n <= r.rating
                                ? 'fill-[#F4A340] text-[#F4A340]'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {formatTimestamp(r.createdAt, lang)}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#176B45] dark:text-[#55C98B] mt-1">
                      {r.title}
                    </h3>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      aria-label="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {r.comment}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

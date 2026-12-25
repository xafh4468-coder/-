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
  updateDoc,
  where,
} from 'firebase/firestore';
import { Heart, Send, Trash2, Users } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { formatTimestamp } from '../lib/dateUtils';
import { tr } from '../lib/i18n';
import type { CommunityPostItem } from '../shared/types';

export const CommunityPage: React.FC = () => {
  const { lang, user, emailVerified, profile, isEligibleAdmin, openAuthModal, notify } = useApp();
  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [category, setCategory] = useState<'tip' | 'meal' | 'recipe' | 'question'>('tip');
  const [filter, setFilter] = useState<'all' | 'tip' | 'meal' | 'recipe' | 'question'>('all');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'community_posts'), where('published', '==', true), limit(60));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setPosts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommunityPostItem, 'id'>) })));
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    if (!emailVerified) {
      notify('error', tr(lang, 'يرجى تأكيد بريدك الإلكتروني أولاً.', 'Please verify your email first.'));
      return;
    }
    if (title.trim().length < 3 || body.trim().length < 5) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'community_posts'), {
        userId: user.uid,
        userName: (profile?.displayName || user.displayName || user.email?.split('@')[0] || 'User').slice(0, 100),
        category,
        title: title.trim().slice(0, 160),
        body: body.trim().slice(0, 2000),
        likesCount: 0,
        published: true,
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setBody('');
      notify('success', tr(lang, 'تم نشر مشاركتك في المجتمع.', 'Post published to community.'));
    } catch {
      notify('error', tr(lang, 'تعذر النشر الآن.', 'Could not publish post.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (post: CommunityPostItem) => {
    if (!post.id) return;
    if (!user || !emailVerified) {
      openAuthModal();
      return;
    }
    const alreadyLiked = Boolean(likedIds[post.id]);
    const nextLikes = Math.max(0, post.likesCount + (alreadyLiked ? -1 : 1));
    setLikedIds((prev) => ({ ...prev, [post.id!]: !alreadyLiked }));
    try {
      await updateDoc(doc(db, 'community_posts', post.id), { likesCount: nextLikes });
    } catch {
      setLikedIds((prev) => ({ ...prev, [post.id!]: alreadyLiked }));
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'community_posts', id));
      notify('info', tr(lang, 'تم حذف المشاركة.', 'Post deleted.'));
    } catch {
      notify('error', tr(lang, 'تعذر حذف المشاركة.', 'Could not delete post.'));
    }
  };

  const filtered = filter === 'all' ? posts : posts.filter((p) => p.category === filter);

  const catLabels = {
    all: tr(lang, 'الكل', 'All'),
    tip: tr(lang, 'نصيحة', 'Tip'),
    meal: tr(lang, 'وجبة', 'Meal'),
    recipe: tr(lang, 'وصفة', 'Recipe'),
    question: tr(lang, 'سؤال', 'Question'),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6 text-[#176B45] dark:text-[#55C98B]" />
          {tr(lang, 'مجتمع كالوري فاست', 'CALORIE FAST Community')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {tr(
            lang,
            'شارك نصائحك الغذائية، وجباتك المتوازنة، وصفاتك الصحية وأسئلتك مع الجميع.',
            'Share nutrition tips, balanced meals, homemade recipes, and questions.'
          )}
        </p>
      </div>

      <form
        onSubmit={handlePublish}
        className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-3"
      >
        <div className="flex flex-wrap gap-2">
          {(['tip', 'meal', 'recipe', 'question'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                category === c
                  ? 'bg-[#176B45] text-white'
                  : 'bg-[#F5F8F6] dark:bg-[#0C1410] text-slate-600 dark:text-slate-300'
              }`}
            >
              {catLabels[c]}
            </button>
          ))}
        </div>
        <input
          type="text"
          maxLength={160}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tr(lang, 'عنوان المشاركة...', 'Post headline...')}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
        />
        <textarea
          rows={3}
          maxLength={2000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={tr(lang, 'اكتب مشاركتك هنا...', 'Write your tip, recipe, or question...')}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-semibold disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {tr(lang, 'نشر', 'Publish')}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {(['all', 'tip', 'meal', 'recipe', 'question'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              filter === f
                ? 'bg-[#176B45] text-white border-[#176B45]'
                : 'bg-white dark:bg-[#14201A] border-slate-200 dark:border-emerald-950 text-slate-600 dark:text-slate-300'
            }`}
          >
            {catLabels[f]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center text-sm text-slate-500">
            {tr(lang, 'لا توجد مشاركات في هذا التصنيف بعد.', 'No community posts in this category yet.')}
          </div>
        ) : (
          filtered.map((post) => {
            const liked = Boolean(post.id && likedIds[post.id]);
            const canDelete = Boolean(user && (user.uid === post.userId || isEligibleAdmin));
            return (
              <article
                key={post.id}
                className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-bold text-[#17251D] dark:text-[#EBF3EE]">{post.userName}</span>
                      <span>•</span>
                      <span className="text-[#176B45] dark:text-[#55C98B] font-semibold">
                        {catLabels[post.category]}
                      </span>
                      <span>{formatTimestamp(post.createdAt, lang)}</span>
                    </div>
                    <h3 className="text-base font-bold mt-1">{post.title}</h3>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600"
                      aria-label="Delete post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {post.body}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => handleLike(post)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                      liked
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400'
                        : 'border-slate-200 dark:border-emerald-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                    <span className="tabular-nums">{post.likesCount}</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

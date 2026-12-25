import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Trash2, Send, Star, Lock } from 'lucide-react';
import { db } from '../../lib/firebase';
import { tr } from '../../lib/i18n';
import { logAdminAction } from './adminUtils';
import type {
  CommunityPostItem,
  IssueItem,
  IssueStatus,
  Language,
  ReviewItem,
  SupportTicket,
} from '../../shared/types';

interface Props {
  lang: Language;
  adminUid: string;
  adminEmail: string;
  tab: 'reviews' | 'issues' | 'support' | 'community' | 'broadcast';
  reviews: ReviewItem[];
  issues: IssueItem[];
  tickets: SupportTicket[];
  posts: CommunityPostItem[];
  notify: (t: 'success' | 'error' | 'info', msg: string) => void;
}

export const AdminCommunityOpsTabs: React.FC<Props> = ({
  lang,
  adminUid,
  adminEmail,
  tab,
  reviews,
  issues,
  tickets,
  posts,
  notify,
}) => {
  const [issueNotes, setIssueNotes] = useState<Record<string, string>>({});
  const [issueFilter, setIssueFilter] = useState<'all' | IssueStatus>('all');
  const [bcTitleAr, setBcTitleAr] = useState('');
  const [bcTitleEn, setBcTitleEn] = useState('');
  const [bcBodyAr, setBcBodyAr] = useState('');
  const [bcBodyEn, setBcBodyEn] = useState('');

  const updateIssue = async (issue: IssueItem, status: IssueStatus) => {
    if (!issue.id) return;
    const note = (issueNotes[issue.id] ?? issue.adminNote ?? '').slice(0, 1000);
    try {
      await updateDoc(doc(db, 'issues', issue.id), {
        status,
        adminNote: note,
        updatedAt: serverTimestamp(),
      });
      await logAdminAction(adminUid, adminEmail, 'update_issue', 'issues', issue.id, `Status=${status}`);
      notify('success', tr(lang, 'تم تحديث البلاغ وإرسال الملاحظة.', 'Issue updated.'));
    } catch {
      notify('error', tr(lang, 'تعذر تحديث البلاغ.', 'Failed to update issue.'));
    }
  };

  const deleteReview = async (id?: string) => {
    if (!id) return;
    await deleteDoc(doc(db, 'reviews', id)).catch(() => {});
    await logAdminAction(adminUid, adminEmail, 'delete_review', 'reviews', id);
    notify('info', tr(lang, 'تم حذف التقييم.', 'Review deleted.'));
  };

  const updateTicketStatus = async (id: string | undefined, status: SupportTicket['status']) => {
    if (!id) return;
    await updateDoc(doc(db, 'support_tickets', id), { status, updatedAt: serverTimestamp() }).catch(() => {});
    await logAdminAction(adminUid, adminEmail, 'update_ticket', 'support_tickets', id, `Status=${status}`);
    notify('success', tr(lang, 'تم تحديث التذكرة.', 'Ticket updated.'));
  };

  const deletePost = async (id?: string) => {
    if (!id) return;
    await deleteDoc(doc(db, 'community_posts', id)).catch(() => {});
    await logAdminAction(adminUid, adminEmail, 'delete_post', 'community_posts', id);
    notify('info', tr(lang, 'تم حذف المنشور.', 'Post deleted.'));
  };

  const sendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcTitleAr.trim() || !bcBodyAr.trim()) return;
    try {
      await addDoc(collection(db, 'notifications'), {
        userId: 'all',
        type: 'system',
        titleAr: bcTitleAr.trim().slice(0, 140),
        titleEn: (bcTitleEn.trim() || bcTitleAr.trim()).slice(0, 140),
        bodyAr: bcBodyAr.trim().slice(0, 600),
        bodyEn: (bcBodyEn.trim() || bcBodyAr.trim()).slice(0, 600),
        read: false,
        createdAt: serverTimestamp(),
      });
      await logAdminAction(adminUid, adminEmail, 'broadcast_notification', 'notifications', 'all', bcTitleAr);
      setBcTitleAr('');
      setBcTitleEn('');
      setBcBodyAr('');
      setBcBodyEn('');
      notify('success', tr(lang, 'تم إرسال الإشعار العام لجميع المستخدمين.', 'Broadcast notification sent.'));
    } catch {
      notify('error', tr(lang, 'تعذر إرسال الإشعار.', 'Failed to send broadcast.'));
    }
  };

  if (tab === 'issues') {
    const list = issueFilter === 'all' ? issues : issues.filter((i) => i.status === issueFilter);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#176B45]" />
            {tr(lang, `جميع بلاغات المشكلات السرية (${issues.length})`, `All Private User Issues (${issues.length})`)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'open', 'in_progress', 'resolved', 'closed'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setIssueFilter(s)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase ${
                  issueFilter === s ? 'bg-[#176B45] text-white' : 'bg-[#F5F8F6] dark:bg-[#0C1410]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">{tr(lang, 'لا توجد مشكلات في هذا التصنيف.', 'No issues found.')}</p>
        ) : (
          list.map((issue) => (
            <div key={issue.id} className="p-4 rounded-2xl border border-slate-200 dark:border-emerald-950 bg-[#F5F8F6] dark:bg-[#0C1410] space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-sm">{issue.title}</span>
                  <div className="text-[11px] text-slate-500">{issue.userName} ({issue.userEmail}) • {issue.category} • {issue.severity}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#14201A] font-bold uppercase">{issue.status}</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{issue.description}</p>
              <textarea
                rows={2}
                value={issueNotes[issue.id || ''] ?? issue.adminNote ?? ''}
                onChange={(e) => setIssueNotes((prev) => ({ ...prev, [issue.id || '']: e.target.value }))}
                placeholder={tr(lang, 'رد/ملاحظة المدير للمستخدم...', 'Admin reply note visible to the author...')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-xs"
              />
              <div className="flex flex-wrap gap-2">
                {(['open', 'in_progress', 'resolved', 'closed'] as IssueStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateIssue(issue, st)}
                    className={`px-3 py-1 rounded-lg font-semibold uppercase ${
                      issue.status === st ? 'bg-[#176B45] text-white' : 'bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <button type="button" onClick={() => issue.id && deleteDoc(doc(db, 'issues', issue.id))} className="ms-auto p-1.5 text-rose-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  if (tab === 'reviews') {
    return (
      <div className="space-y-3">
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">{tr(lang, 'لا توجد تقييمات.', 'No reviews yet.')}</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-4 rounded-2xl border border-slate-200 dark:border-emerald-950 flex justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2 font-bold">
                  <span>{r.userName}</span>
                  <span className="inline-flex items-center gap-0.5 text-[#F4A340]">
                    <Star className="w-3 h-3 fill-current" /> {r.rating}
                  </span>
                </div>
                <div className="font-semibold text-[#176B45] dark:text-[#55C98B] mt-0.5">{r.title}</div>
                <p className="text-slate-600 dark:text-slate-300 mt-1">{r.comment}</p>
              </div>
              <button type="button" onClick={() => deleteReview(r.id)} className="p-2 text-rose-500 self-start">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    );
  }

  if (tab === 'support') {
    return (
      <div className="space-y-3">
        {tickets.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">{tr(lang, 'لا توجد تذاكر دعم.', 'No support tickets.')}</p>
        ) : (
          tickets.map((tk) => (
            <div key={tk.id} className="p-4 rounded-2xl border border-slate-200 dark:border-emerald-950 bg-[#F5F8F6] dark:bg-[#0C1410] space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="font-bold text-sm">{tk.subject}</span>
                <span className="uppercase font-semibold">{tk.status}</span>
              </div>
              <div className="text-slate-500">{tk.userName} ({tk.userEmail})</div>
              <p className="text-slate-700 dark:text-slate-300">{tk.message}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(['open', 'in_progress', 'resolved', 'closed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateTicketStatus(tk.id, st)}
                    className={`px-2.5 py-1 rounded-lg uppercase font-semibold ${
                      tk.status === st ? 'bg-[#176B45] text-white' : 'bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  if (tab === 'community') {
    return (
      <div className="space-y-3">
        {posts.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">{tr(lang, 'لا توجد مشاركات في المجتمع.', 'No community posts.')}</p>
        ) : (
          posts.map((p) => (
            <div key={p.id} className="p-4 rounded-2xl border border-slate-200 dark:border-emerald-950 flex justify-between gap-3 text-xs">
              <div>
                <div className="font-bold">{p.title}</div>
                <div className="text-slate-500">{p.userName} • {p.category} • {p.likesCount} likes</div>
                <p className="text-slate-600 dark:text-slate-300 mt-1">{p.body}</p>
              </div>
              <button type="button" onClick={() => deletePost(p.id)} className="p-2 text-rose-500 self-start">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    );
  }

  return (
    <form onSubmit={sendBroadcast} className="space-y-3 max-w-xl">
      <h3 className="font-bold text-sm">{tr(lang, 'إرسال إشعار عام لكل المستخدمين', 'Broadcast Notification to All Users')}</h3>
      <input value={bcTitleAr} onChange={(e) => setBcTitleAr(e.target.value)} placeholder="العنوان بالعربية" className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm" required />
      <input value={bcTitleEn} onChange={(e) => setBcTitleEn(e.target.value)} placeholder="English Title (optional)" className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm" />
      <textarea rows={2} value={bcBodyAr} onChange={(e) => setBcBodyAr(e.target.value)} placeholder="نص الإشعار بالعربية" className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm" required />
      <textarea rows={2} value={bcBodyEn} onChange={(e) => setBcBodyEn(e.target.value)} placeholder="English Message (optional)" className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm" />
      <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold">
        <Send className="w-4 h-4" /> {tr(lang, 'إرسال الإشعار', 'Send Broadcast')}
      </button>
    </form>
  );
};

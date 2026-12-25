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
import { LifeBuoy, Send, HelpCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { formatTimestamp } from '../lib/dateUtils';
import { tr } from '../lib/i18n';
import type { FaqItem, SupportTicket } from '../shared/types';

export const SupportCenterPage: React.FC = () => {
  const { lang, user, emailVerified, profile, openAuthModal, notify } = useApp();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsubFaq = onSnapshot(
      query(collection(db, 'faqs'), where('published', '==', true), limit(30)),
      (snap) => {
        setFaqs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) })));
      },
      () => {}
    );
    return () => unsubFaq();
  }, []);

  useEffect(() => {
    if (!user) {
      setTickets([]);
      return;
    }
    const unsub = onSnapshot(
      query(collection(db, 'support_tickets'), where('userId', '==', user.uid), limit(30)),
      (snap) => {
        setTickets(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicket, 'id'>) })));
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
      notify('error', tr(lang, 'يرجى تأكيد بريدك الإلكتروني أولاً.', 'Verify your email first.'));
      return;
    }
    if (subject.trim().length < 3 || message.trim().length < 5) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'support_tickets'), {
        userId: user.uid,
        userEmail: (user.email || '').slice(0, 200),
        userName: (profile?.displayName || user.displayName || 'User').slice(0, 100),
        subject: subject.trim().slice(0, 180),
        category: 'general',
        message: message.trim().slice(0, 2000),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubject('');
      setMessage('');
      notify('success', tr(lang, 'تم فتح تذكرة الدعم بنجاح.', 'Support ticket created.'));
    } catch {
      notify('error', tr(lang, 'تعذر فتح التذكرة.', 'Failed to open ticket.'));
    } finally {
      setSubmitting(false);
    }
  };

  const defaultFaqs = [
    {
      qAr: 'هل أرقام السعرات والوزن من الصور دقيقة 100%؟',
      qEn: 'Are calorie and weight estimates from photos 100% exact?',
      aAr: 'لا، الصور وحدها لا تحدد الوزن أو الزيوت المخفية بدقة؛ لذا نعرض لك نطاقاً تقديرياً مع إمكانية تعديل طريقة الطهي والإضافات.',
      aEn: 'No. Photos cannot measure exact weight or hidden oils, so we show an estimated range and let you adjust cooking methods and add-ons.',
    },
    {
      qAr: 'من يرى التقييمات ومن يرى المشكلات؟',
      qEn: 'Who can see Reviews vs. Issues?',
      aAr: 'التقييمات العامة يراها الجميع بشفافية، أما بلاغات المشكلات فهي سرية تماماً ولا يراها إلا صاحبها ومدير التطبيق.',
      aEn: 'Public Reviews are visible to everyone. Private Issue reports are strictly visible only to you and authorized administrators.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LifeBuoy className="w-6 h-6 text-[#176B45] dark:text-[#55C98B]" />
          {tr(lang, 'مركز المساعدة والدعم الفني', 'Help & Support Center')}
        </h1>
      </div>

      {/* FAQs */}
      <div className="space-y-2.5">
        <h2 className="text-base font-bold flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#176B45]" />
          {tr(lang, 'الأسئلة الشائعة', 'Frequently Asked Questions')}
        </h2>
        {(faqs.length > 0
          ? faqs.map((f) => ({ qAr: f.questionAr, qEn: f.questionEn, aAr: f.answerAr, aEn: f.answerEn }))
          : defaultFaqs
        ).map((item, i) => (
          <div key={i} className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 space-y-1.5">
            <h3 className="font-bold text-sm">{lang === 'ar' ? item.qAr : item.qEn}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{lang === 'ar' ? item.aAr : item.aEn}</p>
          </div>
        ))}
      </div>

      {/* Create Ticket */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 space-y-3"
      >
        <h2 className="text-base font-bold">{tr(lang, 'فتح تذكرة دعم جديدة', 'Open a Support Ticket')}</h2>
        <input
          type="text"
          maxLength={180}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={tr(lang, 'موضوع التذكرة...', 'Ticket subject...')}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
        />
        <textarea
          rows={3}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={tr(lang, 'اشرح استفسارك بالتفصيل...', 'Describe how we can help...')}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-semibold disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {tr(lang, 'إرسال التذكرة', 'Submit Ticket')}
          </button>
        </div>
      </form>

      {/* User tickets */}
      {tickets.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-base font-bold">{tr(lang, 'تذاكري السابقة', 'My Support Tickets')}</h2>
          {tickets.map((tk) => (
            <div key={tk.id} className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">{tk.subject}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#176B45]/10 text-[#176B45] dark:text-[#55C98B] uppercase">
                  {tk.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">{tk.message}</p>
              <div className="text-[11px] text-slate-400">{formatTimestamp(tk.createdAt, lang)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

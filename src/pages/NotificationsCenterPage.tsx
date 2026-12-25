import React from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { Bell, CheckCheck } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { formatTimestamp } from '../lib/dateUtils';
import { tr } from '../lib/i18n';

export const NotificationsCenterPage: React.FC = () => {
  const { lang, user, notifications, openAuthModal } = useApp();

  const markRead = async (id?: string, ownerId?: string) => {
    if (!id || !user || ownerId !== user.uid) return;
    await updateDoc(doc(db, 'notifications', id), { read: true }).catch(() => {});
  };

  if (!user) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center space-y-4">
        <Bell className="w-10 h-10 text-[#176B45] dark:text-[#55C98B] mx-auto" />
        <h1 className="text-xl font-bold">{tr(lang, 'الإشعارات', 'Notifications')}</h1>
        <button type="button" onClick={openAuthModal} className="px-6 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold">
          {tr(lang, 'تسجيل الدخول', 'Sign In')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Bell className="w-6 h-6 text-[#176B45] dark:text-[#55C98B]" />
        {tr(lang, 'مركز الإشعارات', 'Notifications')}
      </h1>

      {notifications.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center text-sm text-slate-500">
          {tr(lang, 'لا توجد إشعارات حالياً.', 'No notifications right now.')}
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl bg-white dark:bg-[#14201A] border p-4 flex items-start justify-between gap-3 ${
                n.read
                  ? 'border-slate-200/80 dark:border-emerald-950'
                  : 'border-[#176B45]/50 dark:border-[#55C98B]/40'
              }`}
            >
              <div>
                <div className="font-bold text-sm">{lang === 'ar' ? n.titleAr : n.titleEn}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {lang === 'ar' ? n.bodyAr : n.bodyEn}
                </p>
                <div className="text-[11px] text-slate-400 mt-1.5">{formatTimestamp(n.createdAt, lang)}</div>
              </div>
              {!n.read && n.userId === user.uid && (
                <button
                  type="button"
                  onClick={() => markRead(n.id, n.userId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#176B45]/10 text-[#176B45] dark:text-[#55C98B] shrink-0"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {tr(lang, 'تمت القراءة', 'Mark read')}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

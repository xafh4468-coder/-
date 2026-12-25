import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Save, ShieldAlert, KeyRound } from 'lucide-react';
import { db, getAuthHeaders } from '../../lib/firebase';
import { formatTimestamp } from '../../lib/dateUtils';
import { tr } from '../../lib/i18n';
import { logAdminAction } from './adminUtils';
import type { ActivityLog, AdminRecord, AppSettingsPublic, Language, UserProfile } from '../../shared/types';

interface Props {
  lang: Language;
  adminUid: string;
  adminEmail: string;
  adminSessionToken: string;
  tab: 'users' | 'settings' | 'admins' | 'logs';
  users: UserProfile[];
  admins: AdminRecord[];
  logs: ActivityLog[];
  publicSettings: AppSettingsPublic;
  notify: (t: 'success' | 'error' | 'info', msg: string) => void;
}

export const AdminGovernanceTabs: React.FC<Props> = ({
  lang,
  adminUid,
  adminEmail,
  adminSessionToken,
  tab,
  users,
  admins,
  logs,
  publicSettings,
  notify,
}) => {
  const [bannerAr, setBannerAr] = useState(publicSettings.bannerAr || '');
  const [bannerEn, setBannerEn] = useState(publicSettings.bannerEn || '');
  const [announcementEnabled, setAnnouncementEnabled] = useState(Boolean(publicSettings.announcementEnabled || publicSettings.bannerEnabled));
  const [maintenanceMode, setMaintenanceMode] = useState(Boolean(publicSettings.maintenanceMode));
  const [newTrigger, setNewTrigger] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const toggleUserStatus = async (u: UserProfile) => {
    const next = u.accountStatus === 'active' ? 'disabled' : 'active';
    try {
      await updateDoc(doc(db, 'users', u.uid), { accountStatus: next, updatedAt: serverTimestamp() });
      await logAdminAction(adminUid, adminEmail, 'toggle_user_status', 'users', u.uid, `Status=${next}`);
      notify('success', tr(lang, 'تم تحديث حالة المستخدم.', 'User status updated.'));
    } catch {
      notify('error', tr(lang, 'تعذر تحديث المستخدم.', 'Failed to update user.'));
    }
  };

  const toggleUserPlan = async (u: UserProfile) => {
    const next = u.subscriptionPlan === 'pro' ? 'free' : 'pro';
    try {
      await updateDoc(doc(db, 'users', u.uid), { subscriptionPlan: next, updatedAt: serverTimestamp() });
      await logAdminAction(adminUid, adminEmail, 'change_user_plan', 'users', u.uid, `Plan=${next}`);
      notify('success', tr(lang, 'تم تحديث باقة المستخدم.', 'User plan updated.'));
    } catch {
      notify('error', tr(lang, 'تعذر تحديث الباقة.', 'Failed to update plan.'));
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(
        doc(db, 'app_settings', 'public'),
        {
          bannerAr: bannerAr.slice(0, 300),
          bannerEn: bannerEn.slice(0, 300),
          bannerEnabled: announcementEnabled,
          announcementEnabled,
          maintenanceMode,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await logAdminAction(adminUid, adminEmail, 'update_settings', 'app_settings', 'public', `maintenance=${maintenanceMode}`);
      notify('success', tr(lang, 'تم حفظ إعدادات المنصة.', 'Platform settings saved.'));
    } catch {
      notify('error', tr(lang, 'تعذر حفظ الإعدادات.', 'Failed to save settings.'));
    } finally {
      setSavingSettings(false);
    }
  };

  const saveTriggerCode = async () => {
    if (newTrigger.trim().length < 4) return;
    try {
      const headers = await getAuthHeaders();
      headers['x-admin-session'] = adminSessionToken;
      const resp = await fetch('/api/admin/set-trigger-code', {
        method: 'POST',
        headers,
        body: JSON.stringify({ phrase: newTrigger.trim() }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        notify('error', data.error || tr(lang, 'تعذر الحفظ.', 'Failed to save trigger code.'));
        return;
      }
      setNewTrigger('');
      notify('success', tr(lang, 'تم حفظ رمز البحث السري لهذه الجلسة.', 'Search trigger phrase configured for this session.'));
    } catch {
      notify('error', tr(lang, 'تعذر الاتصال بالخادم.', 'Server connection error.'));
    }
  };

  if (tab === 'users') {
    return (
      <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
        {users.map((u) => (
          <div key={u.uid} className="p-3.5 rounded-xl border border-slate-200 dark:border-emerald-950 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <div className="font-bold truncate">{u.displayName}</div>
              <div className="text-slate-500 truncate" dir="ltr">{u.email}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleUserPlan(u)}
                className="px-2.5 py-1 rounded-lg bg-[#176B45]/10 text-[#176B45] dark:text-[#55C98B] font-bold uppercase"
              >
                {u.subscriptionPlan}
              </button>
              <button
                type="button"
                onClick={() => toggleUserStatus(u)}
                className={`px-2.5 py-1 rounded-lg font-bold uppercase ${
                  u.accountStatus === 'active'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {u.accountStatus}
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tab === 'settings') {
    return (
      <div className="space-y-6 max-w-2xl">
        <form onSubmit={saveSettings} className="space-y-4">
          <h3 className="font-bold text-sm">{tr(lang, 'الشريط الإعلاني ووضع الصيانة', 'Announcement Banner & Maintenance Mode')}</h3>
          <input value={bannerAr} onChange={(e) => setBannerAr(e.target.value)} placeholder="نص الإعلان بالعربية..." className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm" />
          <input value={bannerEn} onChange={(e) => setBannerEn(e.target.value)} placeholder="Announcement text in English..." className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm" />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={announcementEnabled} onChange={(e) => setAnnouncementEnabled(e.target.checked)} className="accent-[#176B45]" />
            <span>{tr(lang, 'تفعيل الشريط الإعلاني في أعلى التطبيق', 'Show global announcement banner')}</span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer text-amber-700 dark:text-[#F4A340]">
            <input type="checkbox" checked={maintenanceMode} onChange={(e) => setMaintenanceMode(e.target.checked)} className="accent-amber-600" />
            <ShieldAlert className="w-4 h-4" />
            <span>{tr(lang, 'تفعيل وضع الصيانة (يحجب غير المديرين فقط)', 'Enable Maintenance Mode (blocks non-admins)')}</span>
          </label>
          <button type="submit" disabled={savingSettings} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold disabled:opacity-60">
            <Save className="w-4 h-4" />
            {tr(lang, 'حفظ الإعدادات', 'Save Settings')}
          </button>
        </form>

        <div className="pt-5 border-t border-slate-200 dark:border-emerald-950 space-y-3">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#176B45]" />
            {tr(lang, 'ضبط كلمة البحث السرية للجلسة (اختياري)', 'Configure Search Trigger Code (First-Run)')}
          </h3>
          <p className="text-xs text-slate-500">
            {tr(
              lang,
              'للأمان الدائم أضف ADMIN_TRIGGER_CODE و ADMIN_PASSCODE داخل Settings > Secrets على الخادم.',
              'For permanent persistence across restarts, set ADMIN_TRIGGER_CODE and ADMIN_PASSCODE in Settings > Secrets.'
            )}
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={newTrigger}
              onChange={(e) => setNewTrigger(e.target.value)}
              placeholder={tr(lang, 'رمز البحث السري الجديد', 'New trigger phrase')}
              dir="ltr"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            />
            <button type="button" onClick={saveTriggerCode} className="px-4 py-2 rounded-xl bg-[#176B45] text-white text-xs font-bold">
              {tr(lang, 'حفظ', 'Set')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'admins') {
    return (
      <div className="space-y-3 text-xs">
        <div className="p-4 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] border border-emerald-200 dark:border-emerald-900">
          <div className="font-bold text-sm">{tr(lang, 'المديرون الأساسيون المحميون', 'Primary Authorized Admins')}</div>
          <div className="text-slate-600 dark:text-slate-300 mt-1" dir="ltr">xafh4468@gmail.com • eyha4568@gmail.com</div>
        </div>
        {admins.map((a) => (
          <div key={a.id || a.uid} className="p-3 rounded-xl border border-slate-200 dark:border-emerald-950 flex justify-between items-center">
            <div>
              <div className="font-bold">{a.displayName}</div>
              <div className="text-slate-500" dir="ltr">{a.email}</div>
            </div>
            <span className="uppercase font-semibold text-[#176B45]">{a.isPrimary ? 'Primary' : 'Admin'}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-[500px] overflow-y-auto text-xs">
      {logs.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-8">{tr(lang, 'لا توجد سجلات نشاط بعد.', 'No audit logs yet.')}</p>
      ) : (
        logs.map((l) => (
          <div key={l.id} className="p-3 rounded-xl border border-slate-200 dark:border-emerald-950 flex flex-wrap justify-between gap-2">
            <div>
              <span className="font-bold">{l.action}</span> → <span className="text-slate-500">{l.targetType}</span>
              {l.details && <div className="text-slate-500 mt-0.5">{l.details}</div>}
            </div>
            <div className="text-end text-slate-400">
              <div dir="ltr">{l.adminEmail}</div>
              <div>{formatTimestamp(l.createdAt, lang)}</div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

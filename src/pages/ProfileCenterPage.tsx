import React, { useState } from 'react';
import { User, Settings, Star, AlertTriangle, LogOut, Save, ShieldCheck } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { tr } from '../lib/i18n';

export const ProfileCenterPage: React.FC = () => {
  const {
    lang,
    user,
    profile,
    updateUserProfile,
    openProfileSetup,
    openAuthModal,
    logout,
    navigate,
    isAdminUnlocked,
  } = useApp();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-10 text-center space-y-4">
        <User className="w-10 h-10 text-[#176B45] dark:text-[#55C98B] mx-auto" />
        <h1 className="text-xl font-bold">{tr(lang, 'حسابي', 'My Profile')}</h1>
        <p className="text-sm text-slate-500">
          {tr(lang, 'سجّل الدخول لإدارة بياناتك ومزامنة وجباتك.', 'Sign in to manage your account and sync meals.')}
        </p>
        <button type="button" onClick={openAuthModal} className="px-6 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold">
          {tr(lang, 'تسجيل الدخول / إنشاء حساب', 'Sign In / Sign Up')}
        </button>
      </div>
    );
  }

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await updateUserProfile({ displayName: displayName.trim().slice(0, 100) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-6 flex flex-wrap items-center gap-4">
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={profile?.displayName || 'User'}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-emerald-900"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-[#176B45]/10 text-[#176B45] dark:text-[#55C98B] flex items-center justify-center font-bold text-2xl">
            {(profile?.displayName || user.email || 'U')[0].toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold truncate">{profile?.displayName || user.displayName || 'User'}</h1>
          <p className="text-xs text-slate-500 truncate" dir="ltr">{user.email}</p>
          <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#176B45]/10 text-[#176B45] dark:text-[#55C98B] uppercase">
            {profile?.subscriptionPlan || 'free'}
          </span>
        </div>
        <button
          type="button"
          onClick={openProfileSetup}
          className="px-4 py-2 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-xs font-semibold"
        >
          {tr(lang, 'الملف الغذائي', 'Nutrition Profile')}
        </button>
      </div>

      <form
        onSubmit={handleSaveName}
        className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 flex flex-col sm:flex-row gap-3 items-end"
      >
        <div className="flex-1 w-full">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {tr(lang, 'الاسم الظاهر', 'Display Name')}
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-semibold disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {tr(lang, 'حفظ', 'Save')}
        </button>
      </form>

      {/* Quick Profile Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex items-center gap-3 text-start hover:border-[#176B45]/50"
        >
          <Settings className="w-5 h-5 text-[#176B45] dark:text-[#55C98B]" />
          <span className="font-semibold text-sm">{tr(lang, 'الإعدادات والخصوصية', 'Settings & Privacy')}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/reviews')}
          className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex items-center gap-3 text-start hover:border-[#F4A340]/60"
        >
          <Star className="w-5 h-5 text-[#F4A340]" />
          <span className="font-semibold text-sm">{tr(lang, 'التقييمات العامة', 'Public Reviews')}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/issues')}
          className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 flex items-center gap-3 text-start hover:border-[#176B45]/50"
        >
          <AlertTriangle className="w-5 h-5 text-[#F4A340]" />
          <span className="font-semibold text-sm">{tr(lang, 'الإبلاغ عن مشكلة (خاص)', 'Report Private Issue')}</span>
        </button>
        {isAdminUnlocked && (
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="rounded-2xl bg-amber-500/15 border border-amber-400/50 p-4 flex items-center gap-3 text-start"
          >
            <ShieldCheck className="w-5 h-5 text-amber-700 dark:text-[#F4A340]" />
            <span className="font-bold text-sm text-amber-800 dark:text-[#F4A340]">
              {tr(lang, 'فتح لوحة المدير', 'Open Admin Panel')}
            </span>
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={logout}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-sm font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40"
      >
        <LogOut className="w-4 h-4" />
        {tr(lang, 'تسجيل الخروج', 'Sign Out')}
      </button>
    </div>
  );
};

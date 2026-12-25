import React, { useState } from 'react';
import { ShieldCheck, Lock, Loader2, ArrowLeft, ArrowRight, KeyRound } from 'lucide-react';
import { getAuthHeaders } from '../lib/firebase';
import { tr } from '../lib/i18n';
import type { AdminStatus, Language } from '../shared/types';

interface AdminLoginPageProps {
  lang: Language;
  userEmail: string;
  adminStatus: AdminStatus | null;
  onVerified: (sessionToken: string) => void;
  onBack: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  lang,
  userEmail,
  adminStatus,
  onVerified,
  onBack,
}) => {
  const isSetup = adminStatus ? !adminStatus.passcodeConfigured : false;
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (passcode.trim().length < 4) {
      setError(tr(lang, 'يجب أن لا تقل كلمة سر المدير عن 4 أحرف.', 'Passcode must be at least 4 characters.'));
      return;
    }
    if (isSetup && passcode !== confirmPasscode) {
      setError(tr(lang, 'كلمتا المرور غير متطابقتين.', 'Passcodes do not match.'));
      return;
    }

    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const resp = await fetch('/api/admin/verify-passcode', {
        method: 'POST',
        headers,
        body: JSON.stringify({ passcode: passcode.trim(), isSetup }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.verified || !data.adminSessionToken) {
        setError(
          data.error ||
            tr(lang, 'كلمة سر المدير غير صحيحة.', 'Incorrect administrator passcode.')
        );
        return;
      }
      onVerified(data.adminSessionToken);
    } catch {
      setError(tr(lang, 'تعذر الاتصال بالخادم للتحقق من الصلاحية.', 'Unable to contact server for verification.'));
    } finally {
      setLoading(false);
    }
  };

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 shadow-xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#176B45]/10 dark:bg-[#55C98B]/15 flex items-center justify-center text-[#176B45] dark:text-[#55C98B]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#17251D] dark:text-[#EBF3EE]">
              {isSetup
                ? tr(lang, 'إعداد كلمة سر المدير لأول مرة', 'First-Run Admin Passcode Setup')
                : tr(lang, 'بوابة دخول المدير المحمية', 'Protected Admin Gate')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate" dir="ltr">
              {userEmail}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {isSetup
            ? tr(
                lang,
                'لم يتم تعيين المتغير ADMIN_PASSCODE في أسرار الخادم بعد. يمكنك إنشاء كلمة سر مؤقتة لهذه الجلسة الآن أو ضبطها بشكل دائم في Settings > Secrets.',
                'ADMIN_PASSCODE is not yet set in server secrets. You can create a session passcode now or configure it permanently in Settings > Secrets.'
              )
            : tr(
                lang,
                'يرجى إدخال كلمة سر المدير للتحقق من الجلسة وفتح لوحة التحكم الكاملة.',
                'Enter your administrator passcode to verify this session and unlock the Admin Panel.'
              )}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {isSetup
                ? tr(lang, 'كلمة سر المدير الجديدة', 'New Admin Passcode')
                : tr(lang, 'كلمة سر المدير', 'Admin Passcode')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="password"
                required
                autoFocus
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                dir="ltr"
                placeholder="••••••••"
                className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
              />
            </div>
          </div>

          {isSetup && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {tr(lang, 'تأكيد كلمة السر', 'Confirm Passcode')}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="password"
                  required
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  dir="ltr"
                  placeholder="••••••••"
                  className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <BackIcon className="w-4 h-4" />
              {tr(lang, 'رجوع', 'Back')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSetup
                ? tr(lang, 'حفظ والدخول', 'Save & Unlock')
                : tr(lang, 'تحقق ودخول', 'Verify & Enter')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

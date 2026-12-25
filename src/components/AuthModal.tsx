import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { X, Loader2, Mail, Lock, User as UserIcon } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { tr } from '../lib/i18n';
import type { Language } from '../shared/types';

export function AuthModal({
  open,
  onClose,
  lang,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onSuccess?: () => void;
}) {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!open) return null;

  const isAr = lang === 'ar';

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(
        msg.includes('popup-closed-by-user')
          ? tr(lang, 'تم إغلاق نافذة تسجيل الدخول.', 'Sign-in popup was closed.')
          : tr(
              lang,
              'تعذر تسجيل الدخول عبر Google. تأكد من السماح بالنوافذ المنبثقة.',
              'Could not sign in with Google. Please allow popups and try again.'
            )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onSuccess?.();
        onClose();
      } else if (mode === 'signup') {
        if (name.trim().length < 2) {
          throw new Error(tr(lang, 'يرجى إدخال الاسم الكامل.', 'Please enter your full name.'));
        }
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() });
        await sendEmailVerification(cred.user).catch(() => {});
        setNotice(
          tr(
            lang,
            'تم إنشاء الحساب وإرسال رابط تأكيد إلى بريدك الإلكتروني.',
            'Account created! A verification link has been sent to your email.'
          )
        );
        onSuccess?.();
        onClose();
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice(
          tr(
            lang,
            'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.',
            'Password reset link has been sent to your email.'
          )
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        setError(tr(lang, 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', 'Invalid email or password.'));
      } else if (msg.includes('auth/email-already-in-use')) {
        setError(
          tr(
            lang,
            'هذا البريد الإلكتروني مستخدم بالفعل. يمكنك تسجيل الدخول.',
            'This email is already registered. Try signing in.'
          )
        );
      } else if (msg.includes('auth/operation-not-allowed')) {
        setError(
          tr(
            lang,
            'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل بعد في Firebase Console. استخدم Google أو فعّل المزود من لوحة Firebase.',
            'Email/Password sign-in is not enabled in Firebase Console yet. Use Google Sign-In or enable Email/Password in Firebase Auth.'
          )
        );
      } else if (msg.includes('weak-password')) {
        setError(
          tr(
            lang,
            'كلمة المرور ضعيفة جداً (يجب أن لا تقل عن 6 أحرف).',
            'Password is too weak (minimum 6 characters).'
          )
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 rounded-2xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#17251D] dark:text-[#EBF3EE]">
              {tr(lang, 'تسجيل الدخول إلى كالوري فاست', 'Sign in to CALORIE FAST')}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {tr(
                lang,
                'احفظ وجباتك وتقاريرك ومفضلتك بأمان في السحابة.',
                'Save your meals, reports, and favorites securely.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-emerald-900 bg-white dark:bg-[#0C1410] hover:bg-slate-50 dark:hover:bg-white/5 text-[#17251D] dark:text-[#EBF3EE] text-sm font-semibold transition-colors disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
            <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z" />
            <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          <span>{tr(lang, 'المتابعة باستخدام Google', 'Continue with Google')}</span>
        </button>

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-slate-200 dark:border-emerald-950" />
          <span className="mx-3 text-xs text-slate-400">
            {tr(lang, 'أو بالبريد الإلكتروني', 'or with email')}
          </span>
          <div className="flex-grow border-t border-slate-200 dark:border-emerald-950" />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F5F8F6] dark:bg-[#0C1410] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setNotice('');
            }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              mode === 'login'
                ? 'bg-white dark:bg-[#14201A] text-[#17251D] dark:text-[#EBF3EE] shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {tr(lang, 'تسجيل الدخول', 'Sign In')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setNotice('');
            }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              mode === 'signup'
                ? 'bg-white dark:bg-[#14201A] text-[#17251D] dark:text-[#EBF3EE] shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {tr(lang, 'إنشاء حساب', 'Sign Up')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'الاسم الكامل', 'Full Name')}
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {tr(lang, 'البريد الإلكتروني', 'Email')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                dir="ltr"
                className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'كلمة المرور', 'Password')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  dir="ltr"
                  className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-300 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
                />
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode('reset');
                  setError('');
                  setNotice('');
                }}
                className="text-xs font-medium text-[#176B45] dark:text-[#55C98B] hover:underline"
              >
                {tr(lang, 'نسيت كلمة المرور؟', 'Forgot password?')}
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {notice && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-700 dark:text-emerald-300">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === 'login'
                ? tr(lang, 'دخول', 'Sign In')
                : mode === 'signup'
                ? tr(lang, 'إنشاء الحساب', 'Create Account')
                : tr(lang, 'إرسال رابط الاستعادة', 'Send Reset Link')}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}

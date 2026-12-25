import React, { useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import type { Language, UserProfile } from '../shared/types';
import { tr } from '../lib/i18n';

interface ProfileSetupModalProps {
  open: boolean;
  lang: Language;
  profile: UserProfile | null;
  onClose: () => void;
  onSave: (patch: Partial<UserProfile>) => Promise<void>;
}

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({
  open,
  lang,
  profile,
  onClose,
  onSave,
}) => {
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '');
  const [heightCm, setHeightCm] = useState(profile?.heightCm ? String(profile.heightCm) : '');
  const [weightKg, setWeightKg] = useState(profile?.weightKg ? String(profile.weightKg) : '');
  const [gender, setGender] = useState(profile?.gender || '');
  const [activityLevel, setActivityLevel] = useState(profile?.activityLevel || 'moderate');
  const [generalGoal, setGeneralGoal] = useState(profile?.generalGoal || 'awareness');
  const [consentSaveImages, setConsentSaveImages] = useState(Boolean(profile?.consentSaveImages));
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const patch: Partial<UserProfile> = {
        profileCompleted: true,
        activityLevel,
        generalGoal,
        consentSaveImages,
      };
      if (gender) patch.gender = gender;
      const ageNum = Number(age);
      if (age && ageNum >= 10 && ageNum <= 120) patch.age = Math.round(ageNum);
      const hNum = Number(heightCm);
      if (heightCm && hNum >= 80 && hNum <= 260) patch.heightCm = Math.round(hNum);
      const wNum = Number(weightKg);
      if (weightKg && wNum >= 20 && wNum <= 400) patch.weightKg = Math.round(wNum * 10) / 10;

      await onSave(patch);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-emerald-950">
          <div>
            <h2 className="text-lg font-bold text-[#17251D] dark:text-[#EBF3EE]">
              {tr(lang, 'إعداد الملف الغذائي (اختياري)', 'Nutrition Profile Setup (Optional)')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {tr(
                lang,
                'يمكنك تخطي هذه الخطوة أو تحديثها لاحقاً من الإعدادات.',
                'You can skip this step or update it anytime in Settings.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'العمر (سنة)', 'Age (years)')}
              </label>
              <input
                type="number"
                min={10}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="25"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'الطول (سم)', 'Height (cm)')}
              </label>
              <input
                type="number"
                min={80}
                max={260}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="172"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'الوزن (كجم)', 'Weight (kg)')}
              </label>
              <input
                type="number"
                min={20}
                max={400}
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="70"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE] focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'النوع (اختياري)', 'Gender (optional)')}
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE]"
              >
                <option value="">{tr(lang, 'غير محدد', 'Prefer not to say')}</option>
                <option value="male">{tr(lang, 'ذكر', 'Male')}</option>
                <option value="female">{tr(lang, 'أنثى', 'Female')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'مستوى النشاط', 'Activity Level')}
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE]"
              >
                <option value="light">{tr(lang, 'خفيف', 'Lightly active')}</option>
                <option value="moderate">{tr(lang, 'متوسط', 'Moderately active')}</option>
                <option value="active">{tr(lang, 'نشط', 'Very active')}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {tr(lang, 'الهدف العام من الاستخدام', 'General Focus')}
            </label>
            <select
              value={generalGoal}
              onChange={(e) => setGeneralGoal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm text-[#17251D] dark:text-[#EBF3EE]"
            >
              <option value="awareness">{tr(lang, 'الوعي الغذائي وفهم السعرات', 'Nutrition awareness')}</option>
              <option value="balanced">{tr(lang, 'الحفاظ على نمط أكل متوازن', 'Balanced eating habits')}</option>
              <option value="protein">{tr(lang, 'متابعة البروتين والمكونات', 'Tracking protein & macros')}</option>
              <option value="explore">{tr(lang, 'استكشاف الوصفات والأكلات المحلية', 'Explore dishes & recipes')}</option>
            </select>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] border border-slate-200/80 dark:border-emerald-950 cursor-pointer">
            <input
              type="checkbox"
              checked={consentSaveImages}
              onChange={(e) => setConsentSaveImages(e.target.checked)}
              className="mt-1 accent-[#176B45]"
            />
            <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {tr(
                lang,
                'أوافق على حفظ مراجع صوري فقط داخل حسابي (تبقى الصور المؤقتة في الذاكرة المحلية ولا نبيع بياناتك).',
                'Optional privacy preference for image-saving consent. Uploaded photos stay in browser memory during analysis.'
              )}
            </span>
          </label>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#176B45] dark:text-[#55C98B] shrink-0" />
            <span>
              {tr(
                lang,
                'المعلومات للأغراض التثقيفية فقط وليست توصيات طبية.',
                'For educational nutrition awareness only — not medical advice.'
              )}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              {tr(lang, 'تخطي', 'Skip')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#176B45] hover:bg-[#115235] text-white disabled:opacity-60 transition-colors"
            >
              {saving ? tr(lang, 'جارٍ الحفظ...', 'Saving...') : tr(lang, 'حفظ التفضيلات', 'Save Profile')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

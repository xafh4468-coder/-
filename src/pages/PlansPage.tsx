import React from 'react';
import { Check, Crown } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { tr } from '../lib/i18n';

export const PlansPage: React.FC = () => {
  const { lang, profile, navigate } = useApp();
  const current = profile?.subscriptionPlan || 'free';

  const plans = [
    {
      id: 'free',
      name: tr(lang, 'الباقة المجانية', 'Free Plan'),
      price: tr(lang, '0 ج.م / شهرياً', '$0 / month'),
      features: [
        tr(lang, 'تحليل الصور والوصف والوزن بالذكاء الاصطناعي', 'Photo, description & weight AI estimates'),
        tr(lang, 'قاعدة بيانات 108 طعام مصري وعالمي', '108+ Egyptian & global reference foods'),
        tr(lang, 'مسح الباركود وقراءة الملصقات الغذائية', 'Barcode lookup & nutrition label OCR'),
        tr(lang, 'سجل الوجبات اليومي والمقارنة والوصفات', 'Meal diary, comparison & recipes'),
        tr(lang, 'التقييمات العامة والإبلاغ عن المشكلات', 'Public reviews & private issue reporting'),
      ],
    },
    {
      id: 'pro',
      name: tr(lang, 'باقة كالوري فاست برو', 'CALORIE FAST Pro'),
      price: tr(lang, 'قريباً (حسب التفعيل)', 'Coming Soon (Managed)'),
      features: [
        tr(lang, 'كل مميزات الباقة المجانية', 'Everything in Free'),
        tr(lang, 'حدود استخدام موسّعة لتحليلات الذكاء الاصطناعي', 'Expanded AI daily analysis quota'),
        tr(lang, 'تقارير تفصيلية PDF / CSV غير محدودة', 'Unlimited detailed PDF & CSV reports'),
        tr(lang, 'أولوية في مراجعة الدعم والتصحيحات', 'Priority support & correction reviews'),
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Crown className="w-6 h-6 text-[#F4A340]" />
          {tr(lang, 'الباقات والخطط', 'Plans & Subscriptions')}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {tr(
            lang,
            'حالياً جميع الميزات الأساسية متاحة مجاناً ولا يوجد تحصيل إلكتروني داخل التطبيق.',
            'All core features are currently free with no in-app billing activated.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {plans.map((p) => {
          const isCurrent = current === p.id;
          return (
            <div
              key={p.id}
              className={`rounded-2xl bg-white dark:bg-[#14201A] border p-6 flex flex-col justify-between gap-5 ${
                p.id === 'pro'
                  ? 'border-[#176B45]/50 dark:border-[#55C98B]/40'
                  : 'border-slate-200/80 dark:border-emerald-950'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">{p.name}</h2>
                  {isCurrent && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#176B45]/10 text-[#176B45] dark:text-[#55C98B]">
                      {tr(lang, 'باقتك الحالية', 'Current')}
                    </span>
                  )}
                </div>
                <div className="text-xl font-bold text-[#176B45] dark:text-[#55C98B]">{p.price}</div>
                <ul className="space-y-2.5 pt-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <Check className="w-4 h-4 text-[#176B45] dark:text-[#55C98B] mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {p.id === 'pro' && (
                <button
                  type="button"
                  onClick={() => navigate('/support')}
                  className="w-full py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold"
                >
                  {tr(lang, 'تواصل للاستفسار', 'Contact Support')}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

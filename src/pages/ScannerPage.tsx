import React, { useMemo, useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  Camera,
  FileText,
  Scale,
  ScanBarcode,
  ReceiptText,
  Upload,
  Loader2,
  BookmarkPlus,
  AlertCircle,
  Edit3,
  X,
} from 'lucide-react';
import { db, getAuthHeaders } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import {
  COOKING_METHOD_LABELS,
  HIDDEN_ADDONS,
  MEAL_TYPE_LABELS,
  SERVING_SIZE_MULTIPLIERS,
  getConfidenceBadge,
  tr,
} from '../lib/i18n';
import { nowTimeHHMM, round0, round1, todayISO } from '../lib/nutrition';
import type {
  AnalysisResult,
  BarcodeProduct,
  CookingMethod,
  LabelAnalysisResult,
  MealType,
  ServingSizeKey,
} from '../shared/types';

type ScannerTab = 'photo' | 'description' | 'weight' | 'label' | 'barcode';

export const ScannerPage: React.FC = () => {
  const { lang, user, emailVerified, openAuthModal, notify, navigate } = useApp();
  const [tab, setTab] = useState<ScannerTab>('photo');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Inputs
  const [foodName, setFoodName] = useState('');
  const [description, setDescription] = useState('');
  const [weightG, setWeightG] = useState('250');
  const [servingKey, setServingKey] = useState<ServingSizeKey>('medium');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [imageMimeType, setImageMimeType] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // Results
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [labelResult, setLabelResult] = useState<LabelAnalysisResult | null>(null);
  const [barcodeResult, setBarcodeResult] = useState<BarcodeProduct | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [overrideMethod, setOverrideMethod] = useState<CookingMethod | ''>('');

  // Correction modal
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [corrName, setCorrName] = useState('');
  const [corrWeight, setCorrWeight] = useState('');
  const [corrReason, setCorrReason] = useState('');
  const [corrSaving, setCorrSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError(tr(lang, 'يرجى اختيار صورة بصيغة JPEG أو PNG أو WebP.', 'Please choose JPEG, PNG, or WebP.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(tr(lang, 'حجم الصورة يجب أن لا يتجاوز 5 ميجابايت.', 'Image must be under 5 MB.'));
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setImagePreview(dataUrl);
      const comma = dataUrl.indexOf(',');
      setImageBase64(comma > -1 ? dataUrl.slice(comma + 1) : '');
      setImageMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const logScanHistory = async (payload: {
    mode: ScannerTab;
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    weightG?: number;
    confidenceLevel?: string;
    barcode?: string;
  }) => {
    if (!user || !emailVerified) return;
    addDoc(collection(db, 'scan_history'), {
      userId: user.uid,
      mode: payload.mode,
      name: payload.name.slice(0, 160),
      calories: round0(payload.calories),
      protein: round1(payload.protein || 0),
      carbs: round1(payload.carbs || 0),
      fat: round1(payload.fat || 0),
      weightG: round1(payload.weightG || 0),
      confidenceLevel: payload.confidenceLevel || 'medium',
      barcode: payload.barcode || '',
      createdAt: serverTimestamp(),
    }).catch(() => {});
  };

  const runFoodAnalysis = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    setError('');
    setAnalysis(null);
    setSelectedAddons([]);
    setOverrideMethod('');

    if (tab === 'photo' && !imageBase64) {
      setError(tr(lang, 'ارفع صورة للوجبة أولاً.', 'Upload a meal photo first.'));
      return;
    }
    if (tab === 'description' && description.trim().length < 3) {
      setError(tr(lang, 'اكتب وصفاً واضحاً للوجبة.', 'Enter a meal description first.'));
      return;
    }
    if (tab === 'weight' && !foodName.trim()) {
      setError(tr(lang, 'أدخل اسم الطعام والوزن.', 'Enter food name and weight.'));
      return;
    }

    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const resp = await fetch('/api/analyze-food', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          mode: tab,
          lang,
          foodName: foodName.trim() || undefined,
          description: description.trim() || undefined,
          weightG: Number(weightG) > 0 ? Number(weightG) : undefined,
          portionMultiplier: SERVING_SIZE_MULTIPLIERS[servingKey].multiplier,
          imageBase64: tab === 'photo' ? imageBase64 : undefined,
          imageMimeType: tab === 'photo' ? imageMimeType : undefined,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.result) {
        setError(data.error || tr(lang, 'تعذر تحليل الوجبة الآن.', 'Unable to analyze food right now.'));
        return;
      }
      const res = data.result as AnalysisResult;
      setAnalysis(res);
      setOverrideMethod(res.cookingMethod);
      await logScanHistory({
        mode: tab,
        name: res.name || 'Meal',
        calories: res.calories,
        protein: res.protein,
        carbs: res.carbs,
        fat: res.fat,
        weightG: res.totalWeightG,
        confidenceLevel: res.confidenceLevel,
      });
    } catch {
      setError(tr(lang, 'حدث خطأ في الاتصال بالخادم.', 'Network error while analyzing.'));
    } finally {
      setLoading(false);
    }
  };

  const runLabelOcr = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (!imageBase64) {
      setError(tr(lang, 'ارفع صورة الملصق الغذائي أولاً.', 'Upload a nutrition label photo first.'));
      return;
    }
    setError('');
    setLabelResult(null);
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const resp = await fetch('/api/read-label', {
        method: 'POST',
        headers,
        body: JSON.stringify({ lang, imageBase64, imageMimeType }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.result) {
        setError(data.error || tr(lang, 'تعذر قراءة الملصق.', 'Could not read label.'));
        return;
      }
      const res = data.result as LabelAnalysisResult;
      setLabelResult(res);
      await logScanHistory({
        mode: 'label',
        name: res.productName || 'Nutrition Label',
        calories: res.calories,
        protein: res.protein,
        carbs: res.carbs,
        fat: res.fat,
        weightG: 100,
        confidenceLevel: 'medium',
      });
    } catch {
      setError(tr(lang, 'خطأ في الاتصال بالخادم.', 'Network error while reading label.'));
    } finally {
      setLoading(false);
    }
  };

  const runBarcodeLookup = async () => {
    const clean = barcodeInput.replace(/\D/g, '');
    if (clean.length < 4 || clean.length > 20) {
      setError(tr(lang, 'أدخل رقم باركود صحيح (4 إلى 20 رقم).', 'Enter a valid barcode (4 to 20 digits).'));
      return;
    }
    setError('');
    setBarcodeResult(null);
    setLoading(true);
    try {
      const resp = await fetch('/api/barcode-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ barcode: clean }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!data.found || !data.product) {
        setError(
          tr(
            lang,
            'لم يُعثر على هذا الباركود في Open Food Facts. جرّب قراءة الملصق الغذائي بالصورة.',
            'Barcode not found in Open Food Facts. Try scanning the nutrition label photo instead.'
          )
        );
        return;
      }
      const prod = data.product as BarcodeProduct;
      setBarcodeResult(prod);
      await logScanHistory({
        mode: 'barcode',
        name: prod.name,
        calories: prod.caloriesPer100g,
        protein: prod.proteinPer100g,
        carbs: prod.carbsPer100g,
        fat: prod.fatPer100g,
        weightG: 100,
        confidenceLevel: 'high',
        barcode: prod.barcode,
      });
    } catch {
      setError(tr(lang, 'تعذر البحث عن الباركود حالياً.', 'Could not reach barcode database.'));
    } finally {
      setLoading(false);
    }
  };

  // Adjusted totals including hidden add-ons and cooking method tweak
  const adjustedAnalysis = useMemo(() => {
    if (!analysis) return null;
    const baseMult = COOKING_METHOD_LABELS[analysis.cookingMethod]?.multiplier || 1;
    const targetMult = overrideMethod ? COOKING_METHOD_LABELS[overrideMethod]?.multiplier || 1 : baseMult;
    const ratio = targetMult / baseMult;
    let extraCal = 0;
    let extraFat = 0;
    let extraCarbs = 0;
    let extraProt = 0;
    for (const id of selectedAddons) {
      const add = HIDDEN_ADDONS.find((a) => a.id === id);
      if (add) {
        extraCal += add.calories;
        extraFat += add.fat;
        extraCarbs += add.carbs;
        extraProt += add.protein;
      }
    }
    return {
      calories: round0(analysis.calories * ratio + extraCal),
      minCalories: round0(analysis.minCalories * ratio + extraCal),
      maxCalories: round0(analysis.maxCalories * ratio + extraCal),
      protein: round1(analysis.protein + extraProt),
      carbs: round1(analysis.carbs + extraCarbs),
      fat: round1(analysis.fat * ratio + extraFat),
      fiber: round1(analysis.fiber),
      sugar: round1(analysis.sugar),
      sodiumMg: round0(analysis.sodiumMg),
    };
  }, [analysis, overrideMethod, selectedAddons]);

  const saveMealToDiary = async (meal: {
    name: string;
    category: string;
    sourceType: 'photo' | 'description' | 'weight' | 'barcode' | 'label';
    confidenceLevel: 'high' | 'medium' | 'low';
    totalWeightG: number;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
    sodiumMg: number;
    description?: string;
    ingredients?: AnalysisResult['ingredients'];
  }) => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (!emailVerified) {
      notify('error', tr(lang, 'يرجى تأكيد بريدك الإلكتروني لحفظ الوجبات.', 'Please verify your email to save meals.'));
      return;
    }
    try {
      await addDoc(collection(db, 'meals'), {
        userId: user.uid,
        name: meal.name.slice(0, 160),
        description: (meal.description || '').slice(0, 600),
        category: meal.category || 'egyptian',
        mealType,
        mealDate: todayISO(),
        mealTime: nowTimeHHMM(),
        sourceType: meal.sourceType,
        confidenceLevel: meal.confidenceLevel,
        totalWeightG: round1(meal.totalWeightG),
        calories: round0(meal.calories),
        protein: round1(meal.protein),
        carbs: round1(meal.carbs),
        fat: round1(meal.fat),
        fiber: round1(meal.fiber),
        sugar: round1(meal.sugar),
        sodiumMg: round0(meal.sodiumMg),
        ingredients: meal.ingredients || [],
        isFavorite: false,
        notes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      notify('success', tr(lang, 'تم حفظ الوجبة في سجل اليوميات!', 'Meal saved to your diary!'));
    } catch {
      notify('error', tr(lang, 'تعذر حفظ الوجبة.', 'Could not save meal.'));
    }
  };

  const submitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !emailVerified || !analysis) return;
    setCorrSaving(true);
    try {
      const headers = await getAuthHeaders();
      await fetch('/api/corrections', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          originalName: analysis.name,
          correctedName: corrName.trim() || analysis.name,
          correctedWeightG: Math.max(1, Number(corrWeight) || analysis.totalWeightG),
          cookingMethod: overrideMethod || analysis.cookingMethod,
          reason: corrReason.trim(),
        }),
      });
      await addDoc(collection(db, 'corrections'), {
        userId: user.uid,
        originalName: analysis.name.slice(0, 160),
        correctedName: (corrName.trim() || analysis.name).slice(0, 160),
        correctedWeightG: Math.max(1, Number(corrWeight) || analysis.totalWeightG),
        cookingMethod: overrideMethod || analysis.cookingMethod,
        reason: corrReason.trim().slice(0, 600),
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setCorrectionOpen(false);
      setCorrReason('');
      notify('success', tr(lang, 'تم إرسال التصحيح لمراجعة المدير.', 'Correction submitted for admin review.'));
    } catch {
      notify('error', tr(lang, 'تعذر إرسال التصحيح.', 'Failed to submit correction.'));
    } finally {
      setCorrSaving(false);
    }
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const tabs: { id: ScannerTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'photo', label: tr(lang, 'تحليل صورة', 'Photo AI'), icon: Camera },
    { id: 'description', label: tr(lang, 'بالوصف', 'Description'), icon: FileText },
    { id: 'weight', label: tr(lang, 'بالوزن', 'By Weight'), icon: Scale },
    { id: 'label', label: tr(lang, 'الملصق الغذائي', 'Label OCR'), icon: ReceiptText },
    { id: 'barcode', label: tr(lang, 'الباركود', 'Barcode'), icon: ScanBarcode },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{tr(lang, 'الماسح الذكي للطعام', 'Smart Food Scanner')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {tr(
            lang,
            'جميع النتائج تقديرية وليست حقائق مخبرية — يمكنك تعديل طريقة الطهي والإضافات المخفية.',
            'All results are estimates, not lab-verified facts. Adjust cooking method and hidden add-ons freely.'
          )}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setError('');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                tab === t.id
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : 'bg-white dark:bg-[#14201A] border-slate-200 dark:border-emerald-950 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Input Card */}
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {tr(lang, 'نوع الوجبة للحفظ', 'Meal Slot')}
            </label>
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value as MealType)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            >
              {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((mt) => (
                <option key={mt} value={mt}>
                  {MEAL_TYPE_LABELS[mt][lang]}
                </option>
              ))}
            </select>
          </div>
          {(tab === 'photo' || tab === 'description' || tab === 'weight') && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {tr(lang, 'حجم الحصة', 'Portion Size')}
              </label>
              <select
                value={servingKey}
                onChange={(e) => setServingKey(e.target.value as ServingSizeKey)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
              >
                {(['small', 'medium', 'large'] as ServingSizeKey[]).map((sk) => (
                  <option key={sk} value={sk}>
                    {SERVING_SIZE_MULTIPLIERS[sk][lang]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {(tab === 'photo' || tab === 'label') && (
          <div className="space-y-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-300 dark:border-emerald-900 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:border-[#176B45] transition-colors bg-[#F5F8F6] dark:bg-[#0C1410]"
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-56 rounded-xl object-contain"
                />
              ) : (
                <>
                  <Upload className="w-8 h-8 text-[#176B45] dark:text-[#55C98B]" />
                  <span className="text-sm font-semibold">
                    {tab === 'photo'
                      ? tr(lang, 'اضغط لرفع صورة الوجبة (JPEG / PNG / WebP)', 'Tap to upload meal photo (JPEG / PNG / WebP)')
                      : tr(lang, 'اضغط لرفع صورة الملصق الغذائي', 'Tap to upload nutrition facts label')}
                  </span>
                  <span className="text-xs text-slate-400">{tr(lang, 'بحد أقصى 5 ميجابايت', 'Max 5 MB')}</span>
                </>
              )}
            </button>
          </div>
        )}

        {(tab === 'photo' || tab === 'weight') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder={
                tab === 'photo'
                  ? tr(lang, 'تلميح اختياري لاسم الطبق (مثال: كشري)', 'Optional dish name hint (e.g., Koshari)')
                  : tr(lang, 'اسم الطعام (مثال: صدر دجاج مشوي)', 'Food name (e.g., Grilled chicken breast)')
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            />
            <input
              type="number"
              min={1}
              max={10000}
              value={weightG}
              onChange={(e) => setWeightG(e.target.value)}
              placeholder={tr(lang, 'الوزن التقريبي بالجرام', 'Weight in grams')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            />
          </div>
        )}

        {(tab === 'description' || tab === 'photo') && (
          <textarea
            rows={tab === 'description' ? 3 : 2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              tab === 'description'
                ? tr(lang, 'صف وجبتك بالتفصيل: مثال طبق كشري متوسط مع ملعقة دقة وبصل...', 'Describe your meal in detail...')
                : tr(lang, 'ملاحظات إضافية اختيارية (طريقة الطهي، صوص، زيت)...', 'Optional notes (cooking method, oil, sauce)...')
            }
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
          />
        )}

        {tab === 'barcode' && (
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              dir="ltr"
              placeholder={tr(lang, 'أدخل رقم الباركود (مثال: 3017620422003)', 'Enter barcode (e.g., 3017620422003)')}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            />
            <button
              type="button"
              onClick={runBarcodeLookup}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {tr(lang, 'بحث', 'Lookup')}
            </button>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {tab !== 'barcode' && (
          <button
            type="button"
            disabled={loading}
            onClick={tab === 'label' ? runLabelOcr : runFoodAnalysis}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold disabled:opacity-60 transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {tab === 'label'
              ? tr(lang, 'قراءة الملصق الغذائي', 'Read Nutrition Label')
              : tr(lang, 'ابدأ التحليل التقديري', 'Run AI Estimation')}
          </button>
        )}
      </div>

      {/* AI Food Analysis Result */}
      {analysis && adjustedAnalysis && tab !== 'label' && tab !== 'barcode' && (
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{analysis.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{analysis.description}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getConfidenceBadge(analysis.confidenceLevel, lang).className}`}>
              {getConfidenceBadge(analysis.confidenceLevel, lang).label} (±{analysis.uncertaintyPercent}%)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] p-3.5">
              <div className="text-xs text-slate-500">{tr(lang, 'السعرات التقديرية', 'Est. Calories')}</div>
              <div className="text-xl font-bold tabular-nums text-[#176B45] dark:text-[#55C98B] mt-1">
                {adjustedAnalysis.calories} kcal
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">
                {adjustedAnalysis.minCalories}–{adjustedAnalysis.maxCalories} kcal
              </div>
            </div>
            <div className="rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] p-3.5">
              <div className="text-xs text-slate-500">{tr(lang, 'الوزن التقديري', 'Est. Weight')}</div>
              <div className="text-xl font-bold tabular-nums mt-1">{round0(analysis.totalWeightG)}g</div>
              <div className="text-[11px] text-slate-400 tabular-nums">
                {round0(analysis.minWeightG)}–{round0(analysis.maxWeightG)}g
              </div>
            </div>
            <div className="rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] p-3.5">
              <div className="text-xs text-slate-500">{tr(lang, 'بروتين / كارب', 'Protein / Carbs')}</div>
              <div className="text-lg font-bold tabular-nums mt-1">
                {adjustedAnalysis.protein}g / {adjustedAnalysis.carbs}g
              </div>
            </div>
            <div className="rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] p-3.5">
              <div className="text-xs text-slate-500">{tr(lang, 'دهون / ألياف / صوديوم', 'Fat / Fiber / Na')}</div>
              <div className="text-sm font-bold tabular-nums mt-1">
                {adjustedAnalysis.fat}g / {adjustedAnalysis.fiber}g / {adjustedAnalysis.sodiumMg}mg
              </div>
            </div>
          </div>

          {/* Cooking Method Override */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              {tr(lang, 'تعديل طريقة الطهي (لتحديث التقدير)', 'Adjust Cooking Method')}
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(COOKING_METHOD_LABELS) as CookingMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setOverrideMethod(m)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    overrideMethod === m
                      ? 'bg-[#176B45] text-white border-[#176B45]'
                      : 'border-slate-200 dark:border-emerald-900 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {COOKING_METHOD_LABELS[m][lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Hidden Add-ons */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {tr(lang, 'إضافات مخفية محتملة (زيت، سمن، طحينة، صوص)', 'Possible Hidden Add-ons')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {HIDDEN_ADDONS.map((add) => {
                const active = selectedAddons.includes(add.id);
                return (
                  <button
                    key={add.id}
                    type="button"
                    onClick={() => toggleAddon(add.id)}
                    className={`p-2.5 rounded-xl border text-start text-xs transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#176B45]/10 border-[#176B45] text-[#176B45] dark:text-[#55C98B] font-semibold'
                        : 'border-slate-200 dark:border-emerald-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span>{lang === 'ar' ? add.ar : add.en}</span>
                    <span className="tabular-nums opacity-80">+{add.calories}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/35 p-3 rounded-xl border border-amber-200/70 dark:border-amber-900/50">
            {analysis.disclaimer}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                saveMealToDiary({
                  name: analysis.name,
                  category: analysis.category,
                  sourceType: tab === 'photo' ? 'photo' : tab === 'description' ? 'description' : 'weight',
                  confidenceLevel: analysis.confidenceLevel,
                  totalWeightG: analysis.totalWeightG,
                  calories: adjustedAnalysis.calories,
                  protein: adjustedAnalysis.protein,
                  carbs: adjustedAnalysis.carbs,
                  fat: adjustedAnalysis.fat,
                  fiber: adjustedAnalysis.fiber,
                  sugar: adjustedAnalysis.sugar,
                  sodiumMg: adjustedAnalysis.sodiumMg,
                  description: analysis.description,
                  ingredients: analysis.ingredients,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold"
            >
              <BookmarkPlus className="w-4 h-4" />
              {tr(lang, 'حفظ في اليوميات', 'Save to Diary')}
            </button>
            <button
              type="button"
              onClick={() => {
                setCorrName(analysis.name);
                setCorrWeight(String(round0(analysis.totalWeightG)));
                setCorrectionOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
            >
              <Edit3 className="w-4 h-4" />
              {tr(lang, 'تصحيح النتيجة', 'Suggest Correction')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/diary')}
              className="text-xs font-semibold text-[#176B45] dark:text-[#55C98B] hover:underline"
            >
              {tr(lang, 'عرض سجل اليوميات', 'View Diary')}
            </button>
          </div>
        </div>
      )}

      {/* Label Result */}
      {labelResult && tab === 'label' && (
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-6 space-y-4">
          <h2 className="text-lg font-bold">{labelResult.productName}</h2>
          <div className="text-xs text-slate-500">
            {tr(lang, 'حجم الحصة: ', 'Serving size: ')} {labelResult.servingSize}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'سعرات', 'Calories')}</div>
              <div className="font-bold tabular-nums">{labelResult.calories} kcal</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'بروتين', 'Protein')}</div>
              <div className="font-bold tabular-nums">{labelResult.protein}g</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'كربوهيدرات', 'Carbs')}</div>
              <div className="font-bold tabular-nums">{labelResult.carbs}g</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'دهون', 'Fat')}</div>
              <div className="font-bold tabular-nums">{labelResult.fat}g</div>
            </div>
          </div>
          {labelResult.notes && <p className="text-xs text-slate-500">{labelResult.notes}</p>}
          <button
            type="button"
            onClick={() =>
              saveMealToDiary({
                name: labelResult.productName,
                category: 'fast_food',
                sourceType: 'label',
                confidenceLevel: 'medium',
                totalWeightG: 100,
                calories: labelResult.calories,
                protein: labelResult.protein,
                carbs: labelResult.carbs,
                fat: labelResult.fat,
                fiber: labelResult.fiber,
                sugar: labelResult.sugar,
                sodiumMg: labelResult.sodiumMg,
              })
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold"
          >
            <BookmarkPlus className="w-4 h-4" />
            {tr(lang, 'حفظ في اليوميات', 'Save to Diary')}
          </button>
        </div>
      )}

      {/* Barcode Result */}
      {barcodeResult && tab === 'barcode' && (
        <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-6 space-y-4">
          <div className="flex items-start gap-4">
            {barcodeResult.imageUrl && (
              <img
                src={barcodeResult.imageUrl}
                alt={barcodeResult.name}
                className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-emerald-900 shrink-0"
                referrerPolicy="no-referrer"
              />
            )}
            <div>
              <h2 className="text-lg font-bold">{barcodeResult.name}</h2>
              <p className="text-xs text-slate-500">
                {barcodeResult.brand} • {barcodeResult.barcode} • {barcodeResult.source}
              </p>
              <p className="text-xs text-slate-400 mt-1">{tr(lang, 'القيم لكل 100 جم', 'Values per 100g')}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'سعرات', 'Calories')}</div>
              <div className="font-bold tabular-nums">{barcodeResult.caloriesPer100g} kcal</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'بروتين', 'Protein')}</div>
              <div className="font-bold tabular-nums">{barcodeResult.proteinPer100g}g</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'كربوهيدرات', 'Carbs')}</div>
              <div className="font-bold tabular-nums">{barcodeResult.carbsPer100g}g</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410]">
              <div className="text-xs text-slate-500">{tr(lang, 'دهون', 'Fat')}</div>
              <div className="font-bold tabular-nums">{barcodeResult.fatPer100g}g</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              saveMealToDiary({
                name: barcodeResult.name,
                category: 'fast_food',
                sourceType: 'barcode',
                confidenceLevel: 'high',
                totalWeightG: 100,
                calories: barcodeResult.caloriesPer100g,
                protein: barcodeResult.proteinPer100g,
                carbs: barcodeResult.carbsPer100g,
                fat: barcodeResult.fatPer100g,
                fiber: barcodeResult.fiberPer100g,
                sugar: barcodeResult.sugarPer100g,
                sodiumMg: barcodeResult.sodiumMgPer100g,
              })
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold"
          >
            <BookmarkPlus className="w-4 h-4" />
            {tr(lang, 'حفظ 100 جم في اليوميات', 'Save 100g to Diary')}
          </button>
        </div>
      )}

      {/* AI Correction Modal */}
      {correctionOpen && analysis && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={submitCorrection}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">{tr(lang, 'إرسال تصحيح لتحليل الذكاء الاصطناعي', 'Submit AI Correction')}</h3>
              <button type="button" onClick={() => setCorrectionOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={corrName}
              onChange={(e) => setCorrName(e.target.value)}
              placeholder={tr(lang, 'الاسم الصحيح للطبق', 'Correct dish name')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            />
            <input
              type="number"
              min={1}
              max={10000}
              value={corrWeight}
              onChange={(e) => setCorrWeight(e.target.value)}
              placeholder={tr(lang, 'الوزن الصحيح (جم)', 'Correct weight (g)')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            />
            <textarea
              rows={3}
              value={corrReason}
              onChange={(e) => setCorrReason(e.target.value)}
              placeholder={tr(lang, 'ملاحظة أو سبب التصحيح...', 'Notes or reason...')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900 bg-[#F5F8F6] dark:bg-[#0C1410] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCorrectionOpen(false)} className="px-4 py-2 rounded-xl text-sm">
                {tr(lang, 'إلغاء', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={corrSaving}
                className="px-5 py-2 rounded-xl bg-[#176B45] text-white text-sm font-semibold disabled:opacity-60"
              >
                {tr(lang, 'إرسال للمراجعة', 'Submit')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

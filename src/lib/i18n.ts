import type { CookingMethod, FoodCategorySlug, Language, MealType, ServingSizeKey } from '../shared/types';

export const BRAND = {
  nameEn: 'CALORIE FAST',
  nameAr: 'كالوري فاست',
  taglineAr: 'صوّر أكلك.. واعرف قيمته الغذائية',
  taglineEn: 'Snap your plate.. know its nutrition.',
};

export const CATEGORY_LABELS: Record<FoodCategorySlug | string, { ar: string; en: string }> = {
  all: { ar: 'الكل', en: 'All' },
  egyptian: { ar: 'أكلات مصرية', en: 'Egyptian Dishes' },
  fruits: { ar: 'فواكه', en: 'Fruits' },
  vegetables: { ar: 'خضروات', en: 'Vegetables' },
  meat: { ar: 'لحوم', en: 'Meat' },
  poultry: { ar: 'دواجن', en: 'Poultry' },
  fish: { ar: 'أسماك ومأكولات بحرية', en: 'Fish & Seafood' },
  grains: { ar: 'حبوب وأرز ومكرونة', en: 'Grains & Pasta' },
  bakery: { ar: 'مخبوزات وعيش', en: 'Bakery & Bread' },
  beverages: { ar: 'مشروبات', en: 'Beverages' },
  sweets: { ar: 'حلويات', en: 'Sweets' },
  fast_food: { ar: 'وجبات سريعة', en: 'Fast Food' },
  dairy: { ar: 'ألبان وأجبان', en: 'Dairy & Cheese' },
};

export const COOKING_METHOD_LABELS: Record<CookingMethod, { ar: string; en: string; multiplier: number }> = {
  raw: { ar: 'نيء / طازج', en: 'Raw / Fresh', multiplier: 1.0 },
  steamed: { ar: 'على البخار', en: 'Steamed', multiplier: 1.0 },
  boiled: { ar: 'مسلوق', en: 'Boiled', multiplier: 1.0 },
  grilled: { ar: 'مشوي', en: 'Grilled', multiplier: 1.08 },
  baked: { ar: 'مخبوز بالفرن', en: 'Baked', multiplier: 1.1 },
  mixed: { ar: 'متنوع / مطبوخ', en: 'Mixed / Cooked', multiplier: 1.12 },
  sauteed: { ar: 'سوتيه / مشوّح', en: 'Sautéed', multiplier: 1.2 },
  fried: { ar: 'مقلي', en: 'Fried', multiplier: 1.38 },
};

export const SERVING_SIZE_MULTIPLIERS: Record<ServingSizeKey, { ar: string; en: string; multiplier: number }> = {
  small: { ar: 'صغير (0.7×)', en: 'Small (0.7×)', multiplier: 0.7 },
  medium: { ar: 'متوسط (1.0×)', en: 'Medium (1.0×)', multiplier: 1.0 },
  large: { ar: 'كبير (1.4×)', en: 'Large (1.4×)', multiplier: 1.4 },
};

export const HIDDEN_ADDONS = [
  { id: 'oil', ar: 'ملعقة زيت نباتي / زيتون', en: '1 tbsp Oil / Olive Oil', calories: 120, fat: 13.5, carbs: 0, protein: 0 },
  { id: 'ghee', ar: 'ملعقة سمن بلدي', en: '1 tbsp Ghee (Samna)', calories: 112, fat: 12.7, carbs: 0, protein: 0 },
  { id: 'butter', ar: 'ملعقة زبدة', en: '1 tbsp Butter', calories: 102, fat: 11.5, carbs: 0, protein: 0.1 },
  { id: 'tahini', ar: 'ملعقة طحينة', en: '1 tbsp Tahini', calories: 89, fat: 8.1, carbs: 3.2, protein: 2.6 },
  { id: 'sauce', ar: 'ملعقتان صوص / مايونيز', en: '2 tbsp Creamy Sauce / Mayo', calories: 185, fat: 19.5, carbs: 1.5, protein: 0.3 },
  { id: 'dressing', ar: 'تتبيلة سلطة جاهزة', en: '2 tbsp Salad Dressing', calories: 130, fat: 13.0, carbs: 3.0, protein: 0.2 },
];

export const MEAL_TYPE_LABELS: Record<MealType, { ar: string; en: string }> = {
  breakfast: { ar: 'فطور', en: 'Breakfast' },
  lunch: { ar: 'غداء', en: 'Lunch' },
  dinner: { ar: 'عشاء', en: 'Dinner' },
  snack: { ar: 'سناك', en: 'Snack' },
};

export const NAV_LABELS = {
  home: { ar: 'الرئيسية', en: 'Home' },
  scanner: { ar: 'الماسح الذكي', en: 'AI Scanner' },
  diary: { ar: 'سجل الوجبات', en: 'Meal Diary' },
  search: { ar: 'البحث وقاعدة الأطعمة', en: 'Search & Foods' },
  favorites: { ar: 'المفضلة والسجل', en: 'Favorites & Scans' },
  recipes: { ar: 'الوصفات', en: 'Recipes' },
  compare: { ar: 'المقارنة', en: 'Compare' },
  assistant: { ar: 'المساعد الغذائي', en: 'Assistant' },
  statistics: { ar: 'الإحصائيات', en: 'Statistics' },
  community: { ar: 'المجتمع', en: 'Community' },
  subscriptions: { ar: 'الباقات', en: 'Plans' },
  feedback: { ar: 'التقييمات والمشكلات', en: 'Reviews & Issues' },
  reviews: { ar: 'التقييمات العامة', en: 'Public Reviews' },
  issues: { ar: 'الإبلاغ عن مشكلة', en: 'Report Issue' },
  support: { ar: 'الدعم الفني', en: 'Support' },
  notifications: { ar: 'الإشعارات', en: 'Notifications' },
  profile: { ar: 'الحساب', en: 'Profile' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
  admin: { ar: 'لوحة المدير', en: 'Admin Panel' },
};

export function tr(lang: Language, ar: string, en: string): string {
  return lang === 'ar' ? ar : en;
}

export function getCategoryLabel(slug: string, lang: Language): string {
  return CATEGORY_LABELS[slug]?.[lang] || slug;
}

export function getMealTypeLabel(mt: MealType, lang: Language): string {
  return MEAL_TYPE_LABELS[mt]?.[lang] || mt;
}

export function getConfidenceBadge(level: string, lang: Language): { label: string; className: string } {
  switch (level) {
    case 'high':
      return {
        label: lang === 'ar' ? 'ثقة مرتفعة (تقدير)' : 'High est.',
        className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
      };
    case 'medium':
      return {
        label: lang === 'ar' ? 'ثقة متوسطة (تقدير)' : 'Medium est.',
        className: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
      };
    case 'manual':
      return {
        label: lang === 'ar' ? 'إدخال يدوي' : 'Manual entry',
        className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      };
    default:
      return {
        label: lang === 'ar' ? 'ثقة منخفضة (تحقق يدوياً)' : 'Low est. (verify)',
        className: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
      };
  }
}

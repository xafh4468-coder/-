export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';

export type AppRoute =
  | '/'
  | '/scanner'
  | '/diary'
  | '/search'
  | '/favorites'
  | '/recipes'
  | '/compare'
  | '/assistant'
  | '/statistics'
  | '/community'
  | '/subscriptions'
  | '/feedback'
  | '/reviews'
  | '/issues'
  | '/support'
  | '/notifications'
  | '/profile'
  | '/settings'
  | '/admin';

export type FoodCategorySlug =
  | 'egyptian'
  | 'fruits'
  | 'vegetables'
  | 'meat'
  | 'poultry'
  | 'fish'
  | 'grains'
  | 'bakery'
  | 'beverages'
  | 'sweets'
  | 'fast_food'
  | 'dairy';

export type CookingMethod =
  | 'grilled'
  | 'boiled'
  | 'steamed'
  | 'baked'
  | 'sauteed'
  | 'fried'
  | 'raw'
  | 'mixed';

export type ServingSizeKey = 'small' | 'medium' | 'large';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type MealSourceType =
  | 'photo'
  | 'description'
  | 'weight'
  | 'manual'
  | 'barcode'
  | 'label'
  | 'recipe';
export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'manual';

export interface IngredientItem {
  name: string;
  weightG: number;
  preparation?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodiumMg: number;
  source?: 'model_detected' | 'user_input' | 'estimated' | 'database';
}

export interface NutritionTotals {
  totalWeightG: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodiumMg: number;
}

export interface AnalysisResult extends NutritionTotals {
  isFood: boolean;
  name: string;
  description: string;
  category: string;
  cookingMethod: CookingMethod;
  visibleAddOns: string[];
  confidenceLevel: 'high' | 'medium' | 'low';
  confidenceReason: string;
  uncertaintyPercent: number;
  minWeightG: number;
  maxWeightG: number;
  minCalories: number;
  maxCalories: number;
  disclaimer: string;
  detectedFromModel: string[];
  userInputs: string[];
  estimatedNotes: string[];
  databaseMatchedNotes: string[];
  ingredients: IngredientItem[];
}

export interface LabelAnalysisResult {
  productName: string;
  servingSize: string;
  calories: number;
  fat: number;
  saturatedFat: number;
  carbs: number;
  sugar: number;
  protein: number;
  fiber: number;
  sodiumMg: number;
  notes: string;
}

export interface BarcodeProduct {
  barcode: string;
  name: string;
  brand: string;
  servingSize: string;
  ingredients: string;
  imageUrl: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number;
  sugarPer100g: number;
  sodiumMgPer100g: number;
  source: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  language: Language;
  theme: ThemeMode;
  privacyShareUsage?: boolean;
  consentSaveImages?: boolean;
  notifySystem?: boolean;
  notifyUpdates?: boolean;
  notifySupport?: boolean;
  notifyAccount?: boolean;
  profileCompleted?: boolean;
  age?: number;
  heightCm?: number;
  weightKg?: number;
  gender?: string;
  activityLevel?: string;
  generalGoal?: string;
  accountStatus: 'active' | 'disabled';
  subscriptionPlan: 'free' | 'pro';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminRecord {
  id?: string;
  uid: string;
  email: string;
  displayName: string;
  isPrimary: boolean;
  permissions: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminStatus {
  uid: string;
  email: string;
  emailVerified: boolean;
  isEligibleAdmin: boolean;
  isPrimaryAdmin: boolean;
  passcodeConfigured: boolean;
  triggerConfigured: boolean;
  isVerifiedSession: boolean;
}

export interface FoodCategory {
  id?: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
}

export interface FoodItem {
  id?: string;
  nameAr: string;
  nameEn: string;
  aliases?: string[];
  category: string;
  descriptionAr?: string;
  descriptionEn?: string;
  barcode?: string;
  servingLabelAr?: string;
  servingLabelEn?: string;
  servingSizeG: number;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number;
  sugarPer100g: number;
  sodiumMgPer100g: number;
  ingredientsAr?: string[];
  ingredientsEn?: string[];
  source: string;
  published: boolean;
  isBuiltIn?: boolean;
  updatedAt?: unknown;
}

export interface MealRecord extends NutritionTotals {
  id?: string;
  userId: string;
  name: string;
  description?: string;
  category: string;
  mealType?: MealType;
  mealDate: string; // YYYY-MM-DD
  mealTime?: string; // HH:mm
  sourceType: MealSourceType;
  confidenceLevel: ConfidenceLevel;
  imageUrl?: string;
  ingredients: IngredientItem[];
  isFavorite?: boolean;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScanHistoryItem {
  id?: string;
  userId: string;
  mode: 'photo' | 'description' | 'weight' | 'barcode' | 'label';
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  weightG?: number;
  confidenceLevel?: string;
  barcode?: string;
  createdAt?: unknown;
}

export interface FavoriteItem {
  id?: string;
  userId: string;
  refType: 'meal' | 'food' | 'recipe';
  refId: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  weightG?: number;
  imageUrl?: string;
  createdAt?: unknown;
}

export interface RecipeItem {
  id?: string;
  titleAr: string;
  titleEn: string;
  category: string;
  descriptionAr: string;
  descriptionEn: string;
  imageUrl: string;
  servings: number;
  prepMinutes: number;
  ingredients: IngredientItem[];
  stepsAr: string[];
  stepsEn: string[];
  published: boolean;
  isCurated?: boolean;
  updatedAt?: unknown;
}

export interface UserRecipeItem {
  id?: string;
  userId: string;
  title: string;
  category?: string;
  notes?: string;
  servings: number;
  prepMinutes: number;
  ingredients: IngredientItem[];
  caloriesPerServing?: number;
  proteinPerServing?: number;
  carbsPerServing?: number;
  fatPerServing?: number;
  createdAt?: unknown;
}

export interface ReviewItem {
  id?: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type IssueCategory = 'bug' | 'ai_accuracy' | 'ui' | 'account' | 'performance' | 'other';
export type IssueSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IssueStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface IssueItem {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  title: string;
  category: IssueCategory;
  severity: IssueSeverity;
  description: string;
  status: IssueStatus;
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CorrectionItem {
  id?: string;
  userId: string;
  originalName: string;
  correctedName: string;
  correctedWeightG: number;
  cookingMethod?: string;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommunityPostItem {
  id?: string;
  userId: string;
  userName: string;
  category: 'tip' | 'meal' | 'recipe' | 'question';
  title: string;
  body: string;
  likesCount: number;
  published: boolean;
  createdAt?: unknown;
}

export interface NotificationItem {
  id?: string;
  userId: string;
  type: 'system' | 'update' | 'support' | 'account';
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  read: boolean;
  createdAt?: unknown;
}

export interface SupportTicket {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  subject: string;
  category: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupportMessage {
  id?: string;
  senderId: string;
  senderRole: 'user' | 'admin';
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export interface ActivityLog {
  id?: string;
  adminId: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: string;
  createdAt?: unknown;
}

export interface AppSettingsPublic {
  appName?: string;
  taglineAr?: string;
  taglineEn?: string;
  defaultLang?: Language;
  bannerAr?: string;
  bannerEn?: string;
  bannerEnabled?: boolean;
  announcementEnabled?: boolean;
  maintenanceMode?: boolean;
  heroNoteAr?: string;
  heroNoteEn?: string;
  aiModel?: string;
  aiDailyLimit?: number;
  aiInstruction?: string;
  updatedAt?: unknown;
}

export interface FaqItem {
  id?: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  category?: string;
  sortOrder: number;
  published: boolean;
}

export interface AiUsageLog {
  id?: string;
  userId: string;
  feature: string;
  model: string;
  success: boolean;
  createdAt?: unknown;
}

export interface ToastNotice {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export const ALL_ROUTES: AppRoute[] = [
  '/',
  '/scanner',
  '/diary',
  '/search',
  '/favorites',
  '/recipes',
  '/compare',
  '/assistant',
  '/statistics',
  '/community',
  '/subscriptions',
  '/feedback',
  '/reviews',
  '/issues',
  '/support',
  '/notifications',
  '/profile',
  '/settings',
  '/admin',
];

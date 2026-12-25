import type { FoodCategory, FoodItem } from './types';

export const FOOD_CATEGORIES: FoodCategory[] = [
  { slug: 'egyptian', nameAr: 'أكلات مصرية', nameEn: 'Egyptian Dishes', sortOrder: 1 },
  { slug: 'fruits', nameAr: 'فواكه', nameEn: 'Fruits', sortOrder: 2 },
  { slug: 'vegetables', nameAr: 'خضروات', nameEn: 'Vegetables', sortOrder: 3 },
  { slug: 'meat', nameAr: 'لحوم', nameEn: 'Meat', sortOrder: 4 },
  { slug: 'poultry', nameAr: 'دواجن', nameEn: 'Poultry', sortOrder: 5 },
  { slug: 'fish', nameAr: 'أسماك ومأكولات بحرية', nameEn: 'Fish & Seafood', sortOrder: 6 },
  { slug: 'grains', nameAr: 'حبوب وأرز ومكرونة', nameEn: 'Grains & Pasta', sortOrder: 7 },
  { slug: 'bakery', nameAr: 'مخبوزات وعيش', nameEn: 'Bakery & Bread', sortOrder: 8 },
  { slug: 'beverages', nameAr: 'مشروبات', nameEn: 'Beverages', sortOrder: 9 },
  { slug: 'sweets', nameAr: 'حلويات', nameEn: 'Sweets', sortOrder: 10 },
  { slug: 'fast_food', nameAr: 'وجبات سريعة', nameEn: 'Fast Food', sortOrder: 11 },
  { slug: 'dairy', nameAr: 'ألبان وأجبان', nameEn: 'Dairy & Cheese', sortOrder: 12 },
];

type RawFoodRow = [
  id: string,
  category: string,
  nameAr: string,
  nameEn: string,
  servingSizeG: number,
  servingLabelAr: string,
  servingLabelEn: string,
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  fiber: number,
  sugar: number,
  sodiumMg: number,
  source: string,
  aliases?: string[]
];

const USDA = 'USDA FoodData Central (ref)';
const REG = 'Regional Composite Estimate';

// 108 real nutrition reference foods across 12 categories (values per 100g)
const RAW_FOODS: RawFoodRow[] = [
  // 1. Egyptian Dishes (14)
  ['eg-koshari', 'egyptian', 'كشري مصري', 'Egyptian Koshari', 350, 'طبق متوسط (350 جم)', 'Medium bowl (350g)', 168, 5.4, 29.5, 3.1, 4.1, 2.2, 310, REG, ['koshary', 'كشرى']],
  ['eg-ful', 'egyptian', 'فول مدمس مطبوخ', 'Ful Medames (Cooked)', 200, 'طبق (200 جم)', 'Bowl (200g)', 110, 7.6, 19.6, 0.4, 5.4, 1.8, 190, USDA, ['فول', 'fava beans']],
  ['eg-taamiya', 'egyptian', 'طعمية / فلافل مصرية مقلية', 'Egyptian Taamiya / Falafel', 60, '3 أقراص (60 جم)', '3 patties (60g)', 318, 13.0, 29.0, 17.0, 5.0, 2.0, 560, REG, ['فلافل', 'tamiya']],
  ['eg-bechamel', 'egyptian', 'مكرونة بشاميل', 'Baked Bechamel Pasta', 250, 'قطعة متوسطة (250 جم)', 'Medium square (250g)', 185, 8.2, 20.4, 7.8, 1.1, 2.5, 390, REG, ['مكرونة فرن', 'macarona bechamel']],
  ['eg-molokhia', 'egyptian', 'ملوخية مطبوخة بالشوربة', 'Cooked Molokhia', 200, 'طبق (200 جم)', 'Bowl (200g)', 52, 3.1, 4.5, 2.4, 1.9, 0.9, 285, REG, ['molokheya']],
  ['eg-mahshi-grape', 'egyptian', 'محشي ورق عنب', 'Stuffed Grape Leaves (Mahshi)', 200, '8 أصابع (200 جم)', '8 rolls (200g)', 152, 2.9, 24.8, 4.6, 2.7, 1.6, 360, REG, ['ورق عنب']],
  ['eg-mahshi-zucchini', 'egyptian', 'محشي كوسة', 'Stuffed Zucchini (Mahshi)', 220, '3 حبات (220 جم)', '3 pieces (220g)', 115, 2.6, 19.2, 3.1, 1.8, 2.4, 290, REG, ['كوسة محشية']],
  ['eg-hawawshi', 'egyptian', 'حواوشي لحم', 'Egyptian Hawawshi (Beef)', 220, 'رغيف (220 جم)', '1 loaf (220g)', 268, 12.6, 24.5, 13.2, 2.1, 1.8, 540, REG, ['hawawshi']],
  ['eg-fattah', 'egyptian', 'فتة مصرية باللحم والصلصة', 'Egyptian Fattah with Beef', 350, 'طبق (350 جم)', 'Plate (350g)', 196, 8.9, 24.0, 7.1, 1.2, 2.1, 410, REG, ['فته']],
  ['eg-baba-ghanoush', 'egyptian', 'بابا غنوج', 'Baba Ghanoush', 80, '3 ملاعق (80 جم)', '3 tbsp (80g)', 132, 3.0, 8.6, 9.8, 3.2, 2.5, 280, USDA, ['باذنجان بالطحينة']],
  ['eg-bamia', 'egyptian', 'بامية بالصلصة واللحم', 'Okra Stew (Bamia)', 240, 'طبق (240 جم)', 'Bowl (240g)', 92, 5.2, 7.8, 4.5, 2.8, 3.1, 310, REG, ['okra stew']],
  ['eg-lentil-soup', 'egyptian', 'شوربة عدس أصفر', 'Egyptian Yellow Lentil Soup', 250, 'طبق (250 جم)', 'Bowl (250g)', 88, 5.1, 13.2, 1.6, 3.2, 2.1, 295, REG, ['عدس']],
  ['eg-feteer', 'egyptian', 'فطير مشلتت', 'Feteer Meshaltet', 150, 'قطعة (150 جم)', 'Slice (150g)', 388, 6.2, 40.5, 22.4, 1.5, 1.8, 320, REG, ['فطير']],
  ['eg-sayadiya', 'egyptian', 'أرز صيادية', 'Sayadiya Brown Rice', 200, 'طبق (200 جم)', 'Bowl (200g)', 158, 2.8, 27.4, 4.1, 1.1, 1.9, 240, REG, ['رز صيادية']],

  // 2. Fruits (10)
  ['fr-apple', 'fruits', 'تفاح طازج', 'Fresh Apple', 180, 'ثمرة متوسطة (180 جم)', '1 medium (180g)', 52, 0.3, 13.8, 0.2, 2.4, 10.4, 1, USDA, ['apple']],
  ['fr-banana', 'fruits', 'موز', 'Banana', 120, 'ثمرة متوسطة (120 جم)', '1 medium (120g)', 89, 1.1, 22.8, 0.3, 2.6, 12.2, 1, USDA, ['banana']],
  ['fr-orange', 'fruits', 'برتقال', 'Orange', 150, 'ثمرة متوسطة (150 جم)', '1 medium (150g)', 47, 0.9, 11.8, 0.1, 2.4, 9.4, 0, USDA, ['orange']],
  ['fr-mango', 'fruits', 'مانجو', 'Mango', 165, 'كوب مقطع (165 جم)', '1 cup diced (165g)', 60, 0.8, 15.0, 0.4, 1.6, 13.7, 1, USDA, ['mango']],
  ['fr-dates', 'fruits', 'تمر / بلح جاف', 'Dates (Dried)', 40, '4 تمرات (40 جم)', '4 dates (40g)', 282, 2.5, 75.0, 0.4, 8.0, 63.4, 2, USDA, ['بلح', 'dates']],
  ['fr-strawberry', 'fruits', 'فراولة', 'Strawberries', 150, 'كوب (150 جم)', '1 cup (150g)', 32, 0.7, 7.7, 0.3, 2.0, 4.9, 1, USDA, ['strawberry']],
  ['fr-watermelon', 'fruits', 'بطيخ', 'Watermelon', 280, 'شريحة كبيرة (280 جم)', '1 wedge (280g)', 30, 0.6, 7.6, 0.2, 0.4, 6.2, 1, USDA, ['watermelon']],
  ['fr-grapes', 'fruits', 'عنب', 'Grapes', 150, 'كوب (150 جم)', '1 cup (150g)', 69, 0.7, 18.1, 0.2, 0.9, 15.5, 2, USDA, ['grapes']],
  ['fr-guava', 'fruits', 'جوافة', 'Guava', 165, 'ثمرة كبيرة (165 جم)', '1 large (165g)', 68, 2.6, 14.3, 1.0, 5.4, 8.9, 2, USDA, ['guava']],
  ['fr-avocado', 'fruits', 'أفوكادو', 'Avocado', 100, 'نصف ثمرة (100 جم)', 'Half fruit (100g)', 160, 2.0, 8.5, 14.7, 6.7, 0.7, 7, USDA, ['avocado']],

  // 3. Vegetables (10)
  ['veg-tomato', 'vegetables', 'طماطم', 'Tomato', 120, 'ثمرة متوسطة (120 جم)', '1 medium (120g)', 18, 0.9, 3.9, 0.2, 1.2, 2.6, 5, USDA, ['بندورة']],
  ['veg-cucumber', 'vegetables', 'خيار', 'Cucumber', 100, 'ثمرة متوسطة (100 جم)', '1 medium (100g)', 15, 0.7, 3.6, 0.1, 0.5, 1.7, 2, USDA, ['cucumber']],
  ['veg-potato-boiled', 'vegetables', 'بطاطس مسلوقة', 'Boiled Potato', 150, 'ثمرة متوسطة (150 جم)', '1 medium (150g)', 87, 1.9, 20.1, 0.1, 1.8, 0.9, 4, USDA, ['بطاطس']],
  ['veg-sweet-potato', 'vegetables', 'بطاطا حلوة مشوية', 'Baked Sweet Potato', 180, 'ثمرة متوسطة (180 جم)', '1 medium (180g)', 90, 2.0, 20.7, 0.2, 3.3, 6.5, 36, USDA, ['بطاطا']],
  ['veg-broccoli', 'vegetables', 'بروكلي على البخار', 'Steamed Broccoli', 150, 'كوب (150 جم)', '1 cup (150g)', 35, 2.4, 7.2, 0.4, 3.3, 1.4, 41, USDA, ['broccoli']],
  ['veg-carrot', 'vegetables', 'جزر طازج', 'Raw Carrot', 80, 'جزرة متوسطة (80 جم)', '1 medium (80g)', 41, 0.9, 9.6, 0.2, 2.8, 4.7, 69, USDA, ['carrot']],
  ['veg-spinach', 'vegetables', 'سبانخ طازجة', 'Fresh Spinach', 60, 'كوبين (60 جم)', '2 cups (60g)', 23, 2.9, 3.6, 0.4, 2.2, 0.4, 79, USDA, ['spinach']],
  ['veg-eggplant', 'vegetables', 'باذنجان مشوي', 'Grilled Eggplant', 150, 'شرائح (150 جم)', 'Slices (150g)', 35, 0.8, 8.7, 0.2, 2.5, 3.2, 1, USDA, ['باذنجان']],
  ['veg-pepper', 'vegetables', 'فلفل رومي ألوان', 'Bell Pepper', 120, 'حبة متوسطة (120 جم)', '1 medium (120g)', 31, 1.0, 6.0, 0.3, 2.1, 4.2, 4, USDA, ['فلفل']],
  ['veg-salad', 'vegetables', 'سلطة خضراء مشكلة', 'Mixed Green Salad', 200, 'طبق (200 جم)', 'Bowl (200g)', 21, 1.0, 4.3, 0.2, 1.7, 2.1, 18, USDA, ['سلطة']],

  // 4. Meat (8)
  ['mt-kofta', 'meat', 'كفتة لحم مشوية', 'Grilled Beef Kofta', 150, '3 أصابع (150 جم)', '3 skewers (150g)', 240, 18.0, 1.6, 17.5, 0.2, 0.4, 300, REG, ['كفتة']],
  ['mt-beef-lean', 'meat', 'لحم بقري مشوي قليل الدهن', 'Lean Grilled Beef Steak', 150, 'شريحة (150 جم)', 'Steak (150g)', 195, 29.0, 0, 8.1, 0, 0, 58, USDA, ['ستيك']],
  ['mt-ground-beef', 'meat', 'لحم مفروم مطبوخ (85%)', 'Cooked Ground Beef (85% lean)', 120, 'حصة (120 جم)', 'Serving (120g)', 250, 25.9, 0, 15.4, 0, 0, 72, USDA, ['مفروم']],
  ['mt-liver', 'meat', 'كبدة بقري مشوية/مطهوّة', 'Cooked Beef Liver', 120, 'حصة (120 جم)', 'Serving (120g)', 175, 26.5, 5.1, 4.7, 0, 0, 79, USDA, ['كبدة', 'كبدة اسكندراني']],
  ['mt-lamb', 'meat', 'لحم ضاني مشوي', 'Grilled Lamb', 150, 'حصة (150 جم)', 'Serving (150g)', 294, 24.5, 0, 21.0, 0, 0, 68, USDA, ['ضاني', 'ريش']],
  ['mt-shawarma-beef', 'meat', 'شاورما لحم', 'Beef Shawarma Meat', 150, 'حصة (150 جم)', 'Serving (150g)', 255, 21.4, 2.2, 17.6, 0.3, 0.6, 520, REG, ['شاورما لحمة']],
  ['mt-sausage', 'meat', 'سجق شرقي مطبوخ', 'Cooked Egyptian Sausage (Sogo)', 120, 'حصة (120 جم)', 'Serving (120g)', 312, 14.8, 3.0, 26.5, 0.4, 0.8, 760, REG, ['سجق']],
  ['mt-kebab', 'meat', 'كباب لحم مشوي', 'Grilled Beef Kebab', 150, 'حصة (150 جم)', 'Serving (150g)', 225, 24.5, 1.5, 13.0, 0.3, 0.5, 340, REG, ['كباب']],

  // 5. Poultry (8)
  ['pl-chicken-breast', 'poultry', 'صدر دجاج مشوي بدون جلد', 'Grilled Skinless Chicken Breast', 150, 'صدر متوسط (150 جم)', '1 breast (150g)', 165, 31.0, 0, 3.6, 0, 0, 74, USDA, ['فراخ', 'بانيه مشوي']],
  ['pl-chicken-thigh', 'poultry', 'ورك دجاج مشوي', 'Roasted Chicken Thigh', 130, 'قطعة (130 جم)', '1 thigh (130g)', 209, 26.0, 0, 10.9, 0, 0, 84, USDA, ['وراك']],
  ['pl-shish-tawook', 'poultry', 'شيش طاووق مشوي', 'Grilled Shish Tawook', 150, 'سيخان (150 جم)', '2 skewers (150g)', 178, 25.0, 2.4, 7.2, 0.4, 0.9, 360, REG, ['شيش طاووق']],
  ['pl-chicken-pane', 'poultry', 'دجاج بانيه مقلي', 'Fried Breaded Chicken Pane', 150, 'قطعة متوسطة (150 جم)', '1 cutlet (150g)', 276, 19.5, 15.8, 14.8, 1.0, 1.2, 460, REG, ['بانيه']],
  ['pl-shawarma-chicken', 'poultry', 'شاورما دجاج', 'Chicken Shawarma Meat', 150, 'حصة (150 جم)', 'Serving (150g)', 208, 24.0, 2.8, 11.2, 0.4, 0.8, 490, REG, ['شاورما فراخ']],
  ['pl-turkey-breast', 'poultry', 'صدور رومي مشوية', 'Roasted Turkey Breast', 120, 'شرائح (120 جم)', 'Slices (120g)', 135, 30.0, 0, 1.0, 0, 0, 55, USDA, ['تركي', 'رومي']],
  ['pl-egg-boiled', 'poultry', 'بيض مسلوق', 'Boiled Egg', 50, 'بيضة واحدة (50 جم)', '1 large egg (50g)', 155, 12.6, 1.1, 10.6, 0, 1.1, 124, USDA, ['بيض']],
  ['pl-egg-omelette', 'poultry', 'أومليت بيض بالخضار', 'Vegetable Egg Omelette', 120, 'بيضتان (120 جم)', '2-egg omelette (120g)', 172, 10.8, 2.5, 13.0, 0.6, 1.4, 240, REG, ['أومليت']],

  // 6. Fish & Seafood (8)
  ['fs-salmon', 'fish', 'سلمون مشوي', 'Grilled Salmon', 150, 'فيليه (150 جم)', 'Fillet (150g)', 206, 22.1, 0, 12.4, 0, 0, 61, USDA, ['salmon']],
  ['fs-tilapia', 'fish', 'سمك بلطي مشوي', 'Grilled Tilapia', 180, 'سمكة متوسطة (180 جم)', 'Medium fish (180g)', 128, 26.2, 0, 2.7, 0, 0, 56, USDA, ['بلطي']],
  ['fs-mackerel', 'fish', 'سمك ماكريل مشوي', 'Grilled Mackerel', 150, 'حصة (150 جم)', 'Serving (150g)', 262, 23.9, 0, 17.8, 0, 0, 83, USDA, ['ماكريل']],
  ['fs-tuna-water', 'fish', 'تونة مصفاة بالماء', 'Canned Tuna in Water (Drained)', 120, 'علبة صغيرة (120 جم)', 'Small can (120g)', 116, 25.5, 0, 0.8, 0, 0, 247, USDA, ['تونة']],
  ['fs-shrimp', 'fish', 'جمبري مشوي', 'Grilled Shrimp', 120, 'حصة (120 جم)', 'Serving (120g)', 99, 24.0, 0.2, 0.3, 0, 0, 111, USDA, ['جمبري']],
  ['fs-calamari', 'fish', 'سبيط / كاليماري مشوي', 'Grilled Calamari / Squid', 120, 'حصة (120 جم)', 'Serving (120g)', 104, 17.9, 3.1, 1.5, 0, 0, 54, USDA, ['سبيط', 'كاليماري']],
  ['fs-seabass', 'fish', 'قاروص مشوي', 'Grilled Sea Bass', 150, 'فيليه (150 جم)', 'Fillet (150g)', 124, 23.6, 0, 2.6, 0, 0, 87, USDA, ['قاروص']],
  ['fs-sardine', 'fish', 'سردين مشوي أو معلب', 'Sardines (Canned/Grilled)', 100, 'علبة صغيرة (100 جم)', 'Serving (100g)', 208, 24.6, 0, 11.5, 0, 0, 307, USDA, ['سردين']],

  // 7. Grains & Pasta (10)
  ['gr-white-rice', 'grains', 'أرز أبيض مطبوخ', 'Cooked White Rice', 180, 'طبق متوسط (180 جم)', 'Medium bowl (180g)', 130, 2.7, 28.2, 0.3, 0.4, 0.1, 5, USDA, ['رز', 'rice']],
  ['gr-brown-rice', 'grains', 'أرز بني مطبوخ', 'Cooked Brown Rice', 180, 'طبق متوسط (180 جم)', 'Medium bowl (180g)', 111, 2.6, 23.0, 0.9, 1.8, 0.4, 5, USDA, ['أرز أسمر']],
  ['gr-basmati', 'grains', 'أرز بسمتي مطبوخ', 'Cooked Basmati Rice', 180, 'طبق (180 جم)', 'Bowl (180g)', 128, 2.7, 28.0, 0.3, 0.4, 0.1, 5, USDA, ['بسمتي']],
  ['gr-pasta', 'grains', 'مكرونة مسلوقة', 'Boiled Pasta', 180, 'طبق (180 جم)', 'Bowl (180g)', 158, 5.8, 30.9, 0.9, 1.8, 0.6, 5, USDA, ['مكرونة']],
  ['gr-oats', 'grains', 'شوفان جاف', 'Dry Rolled Oats', 50, 'نصف كوب (50 جم)', 'Half cup (50g)', 389, 16.9, 66.3, 6.9, 10.6, 0.9, 2, USDA, ['شوفان']],
  ['gr-quinoa', 'grains', 'كينوا مطبوخة', 'Cooked Quinoa', 160, 'كوب (160 جم)', '1 cup (160g)', 120, 4.4, 21.3, 1.9, 2.8, 0.9, 7, USDA, ['كينوا']],
  ['gr-bulgur', 'grains', 'برغل مطبوخ', 'Cooked Bulgur', 160, 'كوب (160 جم)', '1 cup (160g)', 83, 3.1, 18.6, 0.2, 4.5, 0.1, 5, USDA, ['برغل']],
  ['gr-freekeh', 'grains', 'فريك مصري مطبوخ', 'Cooked Freekeh', 160, 'طبق (160 جم)', 'Bowl (160g)', 141, 5.2, 26.8, 1.2, 4.8, 0.6, 12, REG, ['فريك']],
  ['gr-lentils', 'grains', 'عدس بني مسلوق', 'Cooked Brown Lentils', 150, 'كوب (150 جم)', '1 cup (150g)', 116, 9.0, 20.1, 0.4, 7.9, 1.8, 2, USDA, ['عدس بجبة']],
  ['gr-chickpeas', 'grains', 'حمص مسلوق', 'Cooked Chickpeas', 150, 'كوب (150 جم)', '1 cup (150g)', 164, 8.9, 27.4, 2.6, 7.6, 4.8, 7, USDA, ['حمص']],

  // 8. Bakery & Bread (8)
  ['bk-baladi', 'bakery', 'عيش بلدي مصري', 'Egyptian Baladi Bread', 100, 'رغيف متوسط (100 جم)', '1 medium loaf (100g)', 258, 8.8, 52.0, 1.4, 5.5, 1.2, 420, REG, ['خبز بلدي']],
  ['bk-shami', 'bakery', 'عيش شامي أبيض', 'White Shami / Pita Bread', 60, 'رغيف (60 جم)', '1 pita (60g)', 275, 9.1, 55.7, 1.2, 2.2, 1.3, 536, USDA, ['عيش أبيض']],
  ['bk-fino', 'bakery', 'عيش فينو', 'Egyptian Fino Roll', 65, 'رغيف (65 جم)', '1 roll (65g)', 282, 8.4, 52.8, 3.8, 2.1, 4.2, 460, REG, ['فينو']],
  ['bk-toast-brown', 'bakery', 'توست أسمر (قمح كامل)', 'Whole Wheat Toast', 35, 'شريحة (35 جم)', '1 slice (35g)', 247, 13.0, 41.3, 3.4, 7.0, 5.6, 400, USDA, ['توست']],
  ['bk-croissant', 'bakery', 'كرواسون بالزبدة', 'Butter Croissant', 65, 'قطعة (65 جم)', '1 croissant (65g)', 406, 8.2, 45.8, 21.0, 2.6, 11.3, 467, USDA, ['كرواسون']],
  ['bk-bagel', 'bakery', 'بيجل / بقسماط', 'Plain Bagel / Rusk', 70, 'قطعة (70 جم)', '1 piece (70g)', 257, 10.0, 50.5, 1.6, 2.3, 5.1, 430, USDA, ['بقسماط']],
  ['bk-tortilla', 'bakery', 'خبز تورتيلا', 'Flour Tortilla', 50, 'رغيف (50 جم)', '1 tortilla (50g)', 304, 8.1, 50.1, 7.6, 3.2, 2.4, 620, USDA, ['تورتيلا']],
  ['bk-simit', 'bakery', 'سميط بالسمسم', 'Sesame Simit / Ring Bread', 90, 'قطعة (90 جم)', '1 ring (90g)', 318, 9.6, 56.0, 6.2, 3.1, 3.0, 450, REG, ['سميط']],

  // 9. Beverages (8)
  ['bv-tea', 'beverages', 'شاي أحمر بدون سكر', 'Unsweetened Black Tea', 240, 'كوب (240 مل)', '1 cup (240ml)', 1, 0, 0.3, 0, 0, 0, 3, USDA, ['شاي']],
  ['bv-coffee-turkish', 'beverages', 'قهوة تركي سادة', 'Unsweetened Turkish Coffee', 70, 'فنجان (70 مل)', '1 cup (70ml)', 4, 0.2, 0.5, 0.1, 0, 0, 2, REG, ['قهوة']],
  ['bv-latte', 'beverages', 'لاتيه بحليب كامل الدسم', 'Caffe Latte (Whole Milk)', 250, 'كوب (250 مل)', '1 cup (250ml)', 54, 3.0, 4.4, 2.9, 0, 4.4, 42, USDA, ['لاتيه']],
  ['bv-orange-juice', 'beverages', 'عصير برتقال طبيعي', 'Fresh Orange Juice', 240, 'كوب (240 مل)', '1 cup (240ml)', 45, 0.7, 10.4, 0.2, 0.2, 8.4, 1, USDA, ['عصير برتقال']],
  ['bv-cola', 'beverages', 'مشروب غازي كولا', 'Regular Cola Soda', 330, 'كان (330 مل)', '1 can (330ml)', 42, 0, 10.6, 0, 0, 10.6, 4, USDA, ['كولا', 'بيبسي']],
  ['bv-hibiscus', 'beverages', 'كركديه محلى خفيف', 'Lightly Sweetened Karkadeh', 240, 'كوب (240 مل)', '1 cup (240ml)', 26, 0, 6.5, 0, 0, 6.2, 4, REG, ['كركديه']],
  ['bv-sobia', 'beverages', 'سوبيا مصرية', 'Egyptian Sobia Drink', 240, 'كوب (240 مل)', '1 cup (240ml)', 118, 1.8, 19.5, 3.6, 0.4, 16.0, 35, REG, ['سوبيا']],
  ['bv-water', 'beverages', 'ماء', 'Water', 250, 'كوب (250 مل)', '1 cup (250ml)', 0, 0, 0, 0, 0, 0, 2, USDA, ['مياه']],

  // 10. Sweets (8)
  ['sw-kunafa', 'sweets', 'كنافة بالكريمة / القشطة', 'Kunafa with Cream', 120, 'قطعة (120 جم)', '1 piece (120g)', 365, 5.2, 44.0, 18.8, 1.1, 24.5, 190, REG, ['كنافة']],
  ['sw-basbousa', 'sweets', 'بسبوسة بالقطر', 'Basbousa (Semolina Cake)', 100, 'قطعة (100 جم)', '1 square (100g)', 342, 4.1, 56.0, 11.4, 1.2, 34.0, 155, REG, ['بسبوسة']],
  ['sw-baklava', 'sweets', 'بقلاوة بالمكسرات', 'Nut Baklava', 80, 'قطعتان (80 جم)', '2 pieces (80g)', 428, 6.8, 49.0, 23.0, 2.4, 26.0, 160, USDA, ['بقلاوة']],
  ['sw-om-ali', 'sweets', 'أم علي', 'Om Ali Dessert', 180, 'طبق صغير (180 جم)', 'Small bowl (180g)', 248, 5.8, 30.2, 11.6, 1.4, 16.8, 145, REG, ['ام علي']],
  ['sw-roz-bel-laban', 'sweets', 'أرز باللبن', 'Egyptian Rice Pudding', 180, 'كوب (180 جم)', '1 cup (180g)', 135, 3.4, 23.5, 3.0, 0.2, 14.2, 48, REG, ['رز بلبن']],
  ['sw-dark-choc', 'sweets', 'شوكولاتة داكنة (70%)', 'Dark Chocolate (70%)', 30, '3 مربعات (30 جم)', '3 squares (30g)', 598, 7.8, 45.9, 42.6, 10.9, 24.0, 20, USDA, ['شوكولاتة']],
  ['sw-ice-cream', 'sweets', 'آيس كريم فانيليا', 'Vanilla Ice Cream', 100, 'بولتين (100 جم)', '2 scoops (100g)', 207, 3.5, 23.6, 11.0, 0.7, 21.2, 80, USDA, ['ايس كريم']],
  ['sw-honey', 'sweets', 'عسل نحل طبيعي', 'Natural Honey', 21, 'ملعقة كبيرة (21 جم)', '1 tbsp (21g)', 304, 0.3, 82.4, 0, 0.2, 82.1, 4, USDA, ['عسل']],

  // 11. Fast Food (8)
  ['ff-burger', 'fast_food', 'برجر لحم كلاسيك بالخبز', 'Classic Beef Burger', 180, 'ساندوتش (180 جم)', '1 burger (180g)', 274, 14.5, 24.2, 13.0, 1.6, 4.8, 520, USDA, ['برجر']],
  ['ff-pizza', 'fast_food', 'بيتزا مارجريتا', 'Margherita Pizza', 120, 'شريحة متوسطة (120 جم)', '1 slice (120g)', 266, 11.4, 33.3, 9.7, 2.3, 3.6, 598, USDA, ['بيتزا']],
  ['ff-fries', 'fast_food', 'بطاطس مقلية', 'French Fries', 120, 'حجم متوسط (120 جم)', 'Medium (120g)', 312, 3.4, 41.4, 14.7, 3.8, 0.3, 210, USDA, ['فرايز']],
  ['ff-shawarma-wrap', 'fast_food', 'ساندوتش شاورما دجاج (سوري)', 'Chicken Shawarma Wrap', 250, 'ساندوتش (250 جم)', '1 wrap (250g)', 232, 12.8, 25.4, 8.9, 1.8, 2.2, 540, REG, ['شاورما سوري']],
  ['ff-crepe', 'fast_food', 'كريب دجاج بالجبن', 'Chicken & Cheese Crepe', 280, 'ساندوتش (280 جم)', '1 crepe (280g)', 248, 12.2, 23.0, 11.6, 1.4, 2.1, 560, REG, ['كريب']],
  ['ff-fried-chicken', 'fast_food', 'دجاج مقرمش مقلي', 'Crispy Fried Chicken', 140, 'قطعة متوسطة (140 جم)', '1 piece (140g)', 290, 21.0, 11.0, 18.0, 0.8, 0.5, 580, USDA, ['كنتاكي', 'بروستد']],
  ['ff-nuggets', 'fast_food', 'ناجتس دجاج مقلي', 'Chicken Nuggets', 100, '5 قطع (100 جم)', '5 pieces (100g)', 296, 15.5, 16.3, 18.8, 0.9, 0.6, 540, USDA, ['ناجتس']],
  ['ff-hotdog', 'fast_food', 'ساندوتش هوت دوج', 'Hot Dog Sandwich', 110, 'ساندوتش (110 جم)', '1 hot dog (110g)', 282, 10.6, 22.8, 16.4, 1.1, 3.5, 780, USDA, ['هوت دوج']],

  // 12. Dairy & Cheese (8)
  ['dy-milk-whole', 'dairy', 'حليب كامل الدسم', 'Whole Milk', 240, 'كوب (240 مل)', '1 cup (240ml)', 61, 3.2, 4.8, 3.3, 0, 5.1, 43, USDA, ['لبن']],
  ['dy-milk-skim', 'dairy', 'حليب خالي الدسم', 'Skim Milk', 240, 'كوب (240 مل)', '1 cup (240ml)', 34, 3.4, 5.0, 0.1, 0, 5.1, 42, USDA, ['لبن خالي الدسم']],
  ['dy-yogurt', 'dairy', 'زبادي بلدي / طبيعي', 'Plain Natural Yogurt', 170, 'علبة (170 جم)', '1 cup (170g)', 61, 3.5, 4.7, 3.3, 0, 4.7, 46, USDA, ['زبادي']],
  ['dy-greek-yogurt', 'dairy', 'زبادي يوناني سادة', 'Plain Greek Yogurt', 170, 'علبة (170 جم)', '1 cup (170g)', 97, 9.0, 3.6, 5.0, 0, 3.2, 35, USDA, ['يوناني']],
  ['dy-cottage', 'dairy', 'جبنة قريش', 'Egyptian Cottage Cheese (Qareesh)', 100, 'حصة (100 جم)', 'Serving (100g)', 98, 11.1, 3.4, 4.3, 0, 2.7, 340, REG, ['قريش']],
  ['dy-feta', 'dairy', 'جبنة بيضاء / فيتا', 'Feta White Cheese', 50, 'شريحتان (50 جم)', '2 slices (50g)', 264, 14.2, 4.1, 21.3, 0, 4.1, 917, USDA, ['فيتا', 'جبنة بيضاء']],
  ['dy-roumi', 'dairy', 'جبنة رومي', 'Egyptian Roumi Cheese', 40, 'شريحتان (40 جم)', '2 slices (40g)', 365, 24.5, 1.5, 29.0, 0, 0.5, 1120, REG, ['رومي']],
  ['dy-cheddar', 'dairy', 'جبنة شيدر', 'Cheddar Cheese', 30, 'شريحة (30 جم)', '1 slice (30g)', 403, 24.9, 1.3, 33.1, 0, 0.5, 621, USDA, ['شيدر']],
];

export const BUILT_IN_FOODS: FoodItem[] = RAW_FOODS.map(
  ([
    id,
    category,
    nameAr,
    nameEn,
    servingSizeG,
    servingLabelAr,
    servingLabelEn,
    caloriesPer100g,
    proteinPer100g,
    carbsPer100g,
    fatPer100g,
    fiberPer100g,
    sugarPer100g,
    sodiumMgPer100g,
    source,
    aliases,
  ]) => ({
    id,
    category,
    nameAr,
    nameEn,
    servingSizeG,
    servingLabelAr,
    servingLabelEn,
    caloriesPer100g,
    proteinPer100g,
    carbsPer100g,
    fatPer100g,
    fiberPer100g,
    sugarPer100g,
    sodiumMgPer100g,
    source,
    aliases: aliases || [],
    published: true,
    isBuiltIn: true,
  })
);

export const BUILT_IN_FOOD_COUNT = BUILT_IN_FOODS.length;

export function searchFoods(foods: FoodItem[], query: string, category = 'all'): FoodItem[] {
  const q = query.trim().toLowerCase();
  return foods.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    if (item.nameAr.toLowerCase().includes(q)) return true;
    if (item.nameEn.toLowerCase().includes(q)) return true;
    if (item.barcode && item.barcode.toLowerCase().includes(q)) return true;
    if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
    return false;
  });
}

export function scaleFoodPer100g(food: FoodItem, weightG: number, cookingMultiplier = 1.0) {
  const ratio = Math.max(0, weightG) / 100;
  return {
    weightG: Math.round(weightG * 10) / 10,
    calories: Math.round(food.caloriesPer100g * ratio * cookingMultiplier),
    protein: Math.round(food.proteinPer100g * ratio * 10) / 10,
    carbs: Math.round(food.carbsPer100g * ratio * 10) / 10,
    fat: Math.round(food.fatPer100g * ratio * cookingMultiplier * 10) / 10,
    fiber: Math.round(food.fiberPer100g * ratio * 10) / 10,
    sugar: Math.round(food.sugarPer100g * ratio * 10) / 10,
    sodiumMg: Math.round(food.sodiumMgPer100g * ratio),
  };
}

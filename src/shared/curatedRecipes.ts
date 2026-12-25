import koshariImg from '../assets/images/egyptian_koshari_1798206930023.jpg';
import fulImg from '../assets/images/egyptian_ful_medames_1798206930334.jpg';
import bechamelImg from '../assets/images/bechamel_pasta_1798206929604.jpg';
import koftaImg from '../assets/images/grilled_kofta_plate_1798206928434.jpg';
import salmonImg from '../assets/images/healthy_salmon_bowl_1798206930744.jpg';
import heroFlatlayImg from '../assets/images/hero_nutrition_flatlay_1798206929544.jpg';
import type { RecipeItem } from './types';

export const APP_IMAGES = {
  heroFlatlay: heroFlatlayImg,
  koshari: koshariImg,
  ful: fulImg,
  bechamel: bechamelImg,
  kofta: koftaImg,
  salmon: salmonImg,
};

export const CURATED_RECIPES: RecipeItem[] = [
  {
    id: 'curated-koshari',
    titleAr: 'كشري مصري منزلي متوازن',
    titleEn: 'Balanced Homemade Egyptian Koshari',
    category: 'egyptian',
    descriptionAr: 'وصفة كشري غنية بالعدس والحمص مع صلصة طماطم خفيفة الزيت وبصل مقرمش محمص بالفرن.',
    descriptionEn: 'Classic Egyptian koshari rich in lentils and chickpeas with light tomato sauce and oven-crisped onions.',
    imageUrl: koshariImg,
    servings: 4,
    prepMinutes: 40,
    published: true,
    isCurated: true,
    ingredients: [
      { name: 'أرز مصري مطبوخ / Cooked Rice', weightG: 320, calories: 416, protein: 8.6, carbs: 90, fat: 1.0, fiber: 1.3, sugar: 0.3, sodiumMg: 16, source: 'database' },
      { name: 'مكرونة مسلوقة / Boiled Pasta', weightG: 260, calories: 411, protein: 15.1, carbs: 80.3, fat: 2.3, fiber: 4.7, sugar: 1.6, sodiumMg: 13, source: 'database' },
      { name: 'عدس بجبة مسلوق / Brown Lentils', weightG: 220, calories: 255, protein: 19.8, carbs: 44.2, fat: 0.9, fiber: 17.4, sugar: 4.0, sodiumMg: 4, source: 'database' },
      { name: 'حمص مسلوق / Chickpeas', weightG: 140, calories: 230, protein: 12.5, carbs: 38.4, fat: 3.6, fiber: 10.6, sugar: 6.7, sodiumMg: 10, source: 'database' },
      { name: 'صلصة طماطم متبلة / Spiced Tomato Sauce', weightG: 240, calories: 142, protein: 3.4, carbs: 18.0, fat: 6.2, fiber: 4.1, sugar: 9.6, sodiumMg: 620, source: 'estimated' },
    ],
    stepsAr: [
      'يُسلق العدس الأسود مع رشة كمون حتى يقترب من النضج.',
      'تُطهى المكرونة والأرز المصري بشكل منفصل مع تقليل الزيت.',
      'تُجهز صلصة الطماطم بالثوم والخل والكمون مع ملعقة زيت زيتون واحدة.',
      'تُوزع المكونات في طبق التقديم ويضاف الحمص والبصل المحمص بالفرن.',
    ],
    stepsEn: [
      'Simmer brown lentils with cumin until just tender.',
      'Cook rice and pasta separately using minimal oil.',
      'Prepare spiced tomato sauce with garlic, vinegar, cumin, and 1 tbsp olive oil.',
      'Layer in bowls and top with chickpeas and oven-roasted crispy onions.',
    ],
  },
  {
    id: 'curated-ful-bowl',
    titleAr: 'فول مدمس بالليمون وزيت الزيتون',
    titleEn: 'Lemon & Olive Oil Ful Medames Bowl',
    category: 'egyptian',
    descriptionAr: 'فطور مصري تقليدي عالي الألياف والبروتين النباتي مع طماطم وبقدونس وطحينة خفيفة.',
    descriptionEn: 'Traditional Egyptian breakfast high in fiber and plant protein with tomato, parsley, and light tahini.',
    imageUrl: fulImg,
    servings: 2,
    prepMinutes: 12,
    published: true,
    isCurated: true,
    ingredients: [
      { name: 'فول مدمس / Cooked Fava Beans', weightG: 300, calories: 330, protein: 22.8, carbs: 58.8, fat: 1.2, fiber: 16.2, sugar: 5.4, sodiumMg: 15, source: 'database' },
      { name: 'زيت زيتون / Olive Oil', weightG: 14, calories: 124, protein: 0, carbs: 0, fat: 14, fiber: 0, sugar: 0, sodiumMg: 0, source: 'database' },
      { name: 'طحينة / Tahini', weightG: 15, calories: 89, protein: 2.6, carbs: 3.2, fat: 8.1, fiber: 1.4, sugar: 0.1, sodiumMg: 17, source: 'database' },
      { name: 'طماطم وبقدونس وليمون / Tomato, Parsley & Lemon', weightG: 120, calories: 25, protein: 1.2, carbs: 5.0, fat: 0.2, fiber: 1.6, sugar: 3.1, sodiumMg: 8, source: 'database' },
    ],
    stepsAr: [
      'يُسخن الفول المدمس على نار هادئة ويُهرس جزئياً.',
      'يضاف الكمون وعصير الليمون والملح باعتدال.',
      'يزين بزيت الزيتون والطحينة والطماطم المقطعة والبقدونس الطازج.',
    ],
    stepsEn: [
      'Warm fava beans gently and lightly mash.',
      'Season with cumin, fresh lemon juice, and moderate salt.',
      'Finish with olive oil, tahini drizzle, diced tomato, and parsley.',
    ],
  },
  {
    id: 'curated-kofta-plate',
    titleAr: 'طبق كفتة مشوية مع أرز وسلطة',
    titleEn: 'Grilled Kofta Plate with Herb Rice & Salad',
    category: 'meat',
    descriptionAr: 'كفتة لحم بقري مشوية متبلة بالأعشاب مع سلطة خضراء وكمية معتدلة من الأرز.',
    descriptionEn: 'Herb-seasoned grilled beef kofta served with crisp green salad and a moderate portion of rice.',
    imageUrl: koftaImg,
    servings: 2,
    prepMinutes: 30,
    published: true,
    isCurated: true,
    ingredients: [
      { name: 'كفتة لحم مشوية / Grilled Beef Kofta', weightG: 280, calories: 672, protein: 50.4, carbs: 4.5, fat: 49.0, fiber: 0.6, sugar: 1.1, sodiumMg: 840, source: 'estimated' },
      { name: 'أرز بسمتي مطبوخ / Cooked Basmati Rice', weightG: 240, calories: 307, protein: 6.5, carbs: 67.2, fat: 0.7, fiber: 1.0, sugar: 0.2, sodiumMg: 12, source: 'database' },
      { name: 'سلطة خضراء / Mixed Green Salad', weightG: 200, calories: 42, protein: 2.0, carbs: 8.6, fat: 0.4, fiber: 3.4, sugar: 4.2, sodiumMg: 36, source: 'database' },
    ],
    stepsAr: [
      'تُخلط اللحمة المفرومة مع البصل المبشور والبقدونس والتوابل.',
      'تُشكل أصابع الكفتة وتُشوى في الفرن أو على الفحم لمدة 15 دقيقة.',
      'تُقدم ساخنة مع الأرز والسلطة الخضراء الطازجة.',
    ],
    stepsEn: [
      'Mix minced beef with grated onion, parsley, and warm spices.',
      'Shape onto skewers and grill or broil for 15 minutes.',
      'Serve alongside steamed rice and crisp mixed salad.',
    ],
  },
  {
    id: 'curated-salmon-bowl',
    titleAr: 'وعاء سلمون مشوي بالكينوا والأفوكادو',
    titleEn: 'Grilled Salmon Quinoa & Avocado Bowl',
    category: 'fish',
    descriptionAr: 'وجبة متكاملة غنية بأوميجا 3 والألياف مع أرز أسمر أو كينوا وخضروات طازجة.',
    descriptionEn: 'Nutrient-dense omega-3 bowl combining grilled salmon, quinoa, avocado, and crisp greens.',
    imageUrl: salmonImg,
    servings: 2,
    prepMinutes: 25,
    published: true,
    isCurated: true,
    ingredients: [
      { name: 'فيليه سلمون مشوي / Grilled Salmon Fillet', weightG: 260, calories: 536, protein: 57.5, carbs: 0, fat: 32.0, fiber: 0, sugar: 0, sodiumMg: 158, source: 'database' },
      { name: 'كينوا مطبوخة / Cooked Quinoa', weightG: 220, calories: 264, protein: 9.7, carbs: 46.9, fat: 4.2, fiber: 6.2, sugar: 2.0, sodiumMg: 15, source: 'database' },
      { name: 'أفوكادو طازج / Fresh Avocado', weightG: 100, calories: 160, protein: 2.0, carbs: 8.5, fat: 14.7, fiber: 6.7, sugar: 0.7, sodiumMg: 7, source: 'database' },
      { name: 'خيار وخضروات ورقية / Cucumber & Greens', weightG: 160, calories: 28, protein: 1.4, carbs: 5.8, fat: 0.3, fiber: 2.1, sugar: 2.8, sodiumMg: 18, source: 'database' },
    ],
    stepsAr: [
      'يُتبل السلمون بالليمون والفلفل الأسود ويُشوى لمدة 10-12 دقيقة.',
      'تُرتب الكينوا الدافئة في وعاء التقديم مع الخضروات الورقية.',
      'تضاف شرائح الأفوكادو والسلمون المشوي مع رشة سمسم خفيفة.',
    ],
    stepsEn: [
      'Season salmon with lemon and black pepper; grill for 10-12 minutes.',
      'Layer warm quinoa and fresh greens into serving bowls.',
      'Top with sliced avocado, salmon, and a light sprinkle of sesame seeds.',
    ],
  },
  {
    id: 'curated-bechamel-light',
    titleAr: 'مكرونة بشاميل منزلية مخففة',
    titleEn: 'Lighter Homemade Baked Bechamel Pasta',
    category: 'egyptian',
    descriptionAr: 'نسخة منزلية أخف من المكرونة البشاميل بحليب قليل الدسم ولحم مفروم قليل الدهون.',
    descriptionEn: 'A lighter take on classic Egyptian baked bechamel pasta made with reduced-fat milk and lean beef.',
    imageUrl: bechamelImg,
    servings: 6,
    prepMinutes: 55,
    published: true,
    isCurated: true,
    ingredients: [
      { name: 'مكرونة فرن مسلوقة / Boiled Penne Pasta', weightG: 600, calories: 948, protein: 34.8, carbs: 185.4, fat: 5.4, fiber: 10.8, sugar: 3.6, sodiumMg: 30, source: 'database' },
      { name: 'لحم مفروم معصج / Lean Cooked Beef', weightG: 400, calories: 720, protein: 96.0, carbs: 2.0, fat: 34.0, fiber: 0, sugar: 0.8, sodiumMg: 480, source: 'database' },
      { name: 'صلصة بشاميل خفيفة / Light Bechamel Sauce', weightG: 450, calories: 472, protein: 16.5, carbs: 49.5, fat: 22.5, fiber: 1.4, sugar: 14.0, sodiumMg: 920, source: 'estimated' },
    ],
    stepsAr: [
      'تُسلق المكرونة نصف سلق وتُصفى جيداً.',
      'يُعصج اللحم المفروم مع البصل والبهارات بدون دهون زائدة.',
      'يُحضر البشاميل بالحليب قليل الدسم وملعقتي دقيق مع جوزة الطيب.',
      'تُرص الطبقات في صينية وتُخبز حتى يحمر الوجه.',
    ],
    stepsEn: [
      'Boil penne pasta until al dente and drain well.',
      'Brown lean ground beef with diced onions and spices.',
      'Whisk a light bechamel using reduced-fat milk, flour, and a pinch of nutmeg.',
      'Layer pasta, beef, and sauce in a baking dish and bake until golden.',
    ],
  },
];

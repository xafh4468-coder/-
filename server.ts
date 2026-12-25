import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { initializeApp as initAdminApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_AI_MODEL = 'gemini-helium';
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Admin allowlist purely from server env (with workspace owner & requested admin email defaults)
const adminEmailsSet = new Set(
  [
    process.env.ADMIN_EMAIL || 'xafh4468@gmail.com',
    ...(process.env.ADMIN_EMAILS || 'xafh4468@gmail.com,eyha4568@gmail.com').split(','),
  ]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

// Ephemeral HMAC key for short-lived admin session tokens (in-memory fallback per security guidelines)
const SESSION_SIGNING_KEY = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// First-run passcode & trigger hash store (only used if env vars are unset in preview)
let claimedPasscodeSalt = '';
let claimedPasscodeHash = '';
let claimedTriggerSalt = '';
let claimedTriggerHash = '';

function hashSecret(val: string, salt?: string): { salt: string; hash: string } {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(val, s, 64).toString('hex');
  return { salt: s, hash: h };
}

function timingSafeMatch(input: string, expectedPlain: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expectedPlain, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function timingSafeHashMatch(input: string, salt: string, storedHex: string): boolean {
  const derived = crypto.scryptSync(input, salt, 64);
  const stored = Buffer.from(storedHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function signAdminSession(uid: string, email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid,
      email,
      exp: Date.now() + 2 * 60 * 60 * 1000, // 2h TTL
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminSession(token: string | undefined, expectedUid: string): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed.uid === expectedUid && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

// Load firebase-applet-config.json safely
const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
if (!firebaseProjectId && fs.existsSync(firebaseConfigPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));
    firebaseProjectId = typeof raw.projectId === 'string' ? raw.projectId : '';
  } catch (err) {
    console.error('Failed to read firebase-applet-config.json:', err);
  }
}

const adminApp = firebaseProjectId
  ? getApps().length
    ? getApp()
    : initAdminApp({ projectId: firebaseProjectId })
  : null;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface VerifiedCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
  isEligibleAdmin: boolean;
}

async function verifyBearerToken(req: express.Request): Promise<VerifiedCaller | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ') || !adminApp) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    const decoded = await getAdminAuth(adminApp).verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const emailVerified = Boolean(decoded.email_verified);
    return {
      uid: decoded.uid,
      email,
      emailVerified,
      isEligibleAdmin: emailVerified && adminEmailsSet.has(email),
    };
  } catch {
    return null;
  }
}

async function requireAuth(req: express.Request, res: express.Response): Promise<VerifiedCaller | null> {
  const caller = await verifyBearerToken(req);
  if (!caller) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return null;
  }
  return caller;
}

function validateImagePayload(base64?: string, mimeType?: string): { ok: boolean; error?: string } {
  if (!base64) return { ok: true };
  if (!mimeType || !ALLOWED_IMAGE_TYPES.has(mimeType)) {
    return { ok: false, error: 'Unsupported image format. Allowed: JPEG, PNG, WebP.' };
  }
  const approxBytes = Math.ceil((base64.length * 3) / 4);
  if (approxBytes > MAX_IMAGE_BYTES) {
    return { ok: false, error: 'Image is too large. Maximum size is 5 MB.' };
  }
  return { ok: true };
}

function handleGeminiError(err: unknown, res: express.Response) {
  const msg = err instanceof Error ? err.message : String(err);
  console.error('Gemini API error:', msg);
  if (msg.includes('GEMINI_API_KEY')) {
    return res.status(503).json({
      error: 'AI service key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.',
    });
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI rate limit reached. Please wait a moment and try again.',
    });
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return res.status(403).json({
      error: 'AI API key rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
    });
  }
  return res.status(502).json({
    error: 'Unable to complete AI analysis right now. Please try again with clearer input.',
  });
}

// --- Zod Schemas ---
const AnalyzeFoodSchema = z.object({
  mode: z.enum(['photo', 'description', 'weight']).default('photo'),
  lang: z.enum(['ar', 'en']).default('ar'),
  foodName: z.string().max(160).optional(),
  description: z.string().max(1200).optional(),
  weightG: z.number().min(1).max(10000).optional(),
  portionMultiplier: z.number().min(0.2).max(5).optional(),
  imageBase64: z.string().max(8_000_000).optional(),
  imageMimeType: z.string().max(40).optional(),
  preferredModel: z.enum(['gemini-helium', 'gemini-3.5-flash-lite']).optional(),
});

const AnalyzeLabelSchema = z.object({
  lang: z.enum(['ar', 'en']).default('ar'),
  imageBase64: z.string().min(20).max(8_000_000),
  imageMimeType: z.string().max(40),
});

const BarcodeSchema = z.object({
  barcode: z.string().regex(/^[0-9]{4,20}$/),
});

const AssistantSchema = z.object({
  lang: z.enum(['ar', 'en']).default('ar'),
  message: z.string().min(1).max(1500),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(1500),
      })
    )
    .max(12)
    .optional(),
});

const TriggerSchema = z.object({
  phrase: z.string().min(1).max(160),
});

const PasscodeSchema = z.object({
  passcode: z.string().min(4).max(160),
  isSetup: z.boolean().optional(),
});

const CorrectionSchema = z.object({
  originalName: z.string().min(1).max(160),
  correctedName: z.string().min(1).max(160),
  correctedWeightG: z.number().min(1).max(10000),
  cookingMethod: z.string().max(60).optional(),
  reason: z.string().max(600).optional(),
});

// Simple per-user in-memory trigger/passcode rate limit
const attemptMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxAttempts = 8, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const rec = attemptMap.get(key);
  if (!rec || now > rec.resetAt) {
    attemptMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (rec.count >= maxAttempts) return false;
  rec.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '10mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      authVerifierReady: Boolean(adminApp),
    });
  });

  // Admin status (checks Firebase token only, never leaks secrets)
  app.get('/api/admin/status', async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;
    const sessionHeader = req.headers['x-admin-session'];
    const sessionToken = typeof sessionHeader === 'string' ? sessionHeader : undefined;
    const passcodeEnvSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const triggerEnvSet = Boolean(process.env.ADMIN_TRIGGER_CODE && process.env.ADMIN_TRIGGER_CODE.trim().length > 0);

    res.json({
      uid: caller.uid,
      email: caller.email,
      emailVerified: caller.emailVerified,
      isEligibleAdmin: caller.isEligibleAdmin,
      isPrimaryAdmin: caller.isEligibleAdmin,
      passcodeConfigured: passcodeEnvSet || Boolean(claimedPasscodeHash),
      triggerConfigured: triggerEnvSet || Boolean(claimedTriggerHash),
      isVerifiedSession: caller.isEligibleAdmin && verifyAdminSession(sessionToken, caller.uid),
    });
  });

  // Legacy alias
  app.get('/api/auth/admin-check', async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;
    res.json({
      uid: caller.uid,
      email: caller.email,
      emailVerified: caller.emailVerified,
      isPrimaryAdmin: caller.isEligibleAdmin,
      isEligibleAdmin: caller.isEligibleAdmin,
    });
  });

  // Hidden Admin Trigger check (server-side only; never leaks secret phrase to frontend!)
  app.post('/api/admin/check-trigger', async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;
    if (!caller.isEligibleAdmin) {
      return res.json({ unlocked: false });
    }
    if (!checkRateLimit(`trigger:${caller.uid}`, 12)) {
      return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    }
    const parsed = TriggerSchema.safeParse(req.body);
    if (!parsed.success) return res.json({ unlocked: false });

    const phrase = parsed.data.phrase.trim();
    const envTrigger = (process.env.ADMIN_TRIGGER_CODE || '').trim();

    if (envTrigger) {
      const ok = timingSafeMatch(phrase, envTrigger);
      return res.json({ unlocked: ok });
    }
    if (claimedTriggerHash && claimedTriggerSalt) {
      const ok = timingSafeHashMatch(phrase, claimedTriggerSalt, claimedTriggerHash);
      return res.json({ unlocked: ok });
    }
    // Not configured yet in env: return triggerConfigured=false without unlocking blindly
    return res.json({ unlocked: false, triggerNotConfigured: true });
  });

  // Admin Passcode verification (supports first-run setup when ADMIN_PASSCODE env var is unset)
  app.post('/api/admin/verify-passcode', async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;
    if (!caller.isEligibleAdmin) {
      return res.status(403).json({ error: 'Account is not authorized for administrator access.' });
    }
    if (!checkRateLimit(`pass:${caller.uid}`, 8)) {
      return res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes.' });
    }
    const parsed = PasscodeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Passcode must be at least 4 characters.' });
    }
    const { passcode, isSetup } = parsed.data;
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPass) {
      if (!timingSafeMatch(passcode, envPass)) {
        return res.status(401).json({ error: 'Incorrect administrator passcode.' });
      }
      return res.json({
        verified: true,
        adminSessionToken: signAdminSession(caller.uid, caller.email),
      });
    }

    // First-run setup mode when ADMIN_PASSCODE is unset in env
    if (!claimedPasscodeHash) {
      if (!isSetup) {
        return res.status(400).json({
          error: 'No admin passcode configured yet. Set one up or add ADMIN_PASSCODE in Settings > Secrets.',
          needsSetup: true,
        });
      }
      const created = hashSecret(passcode);
      claimedPasscodeSalt = created.salt;
      claimedPasscodeHash = created.hash;
      return res.json({
        verified: true,
        setupCompleted: true,
        adminSessionToken: signAdminSession(caller.uid, caller.email),
      });
    }

    if (!timingSafeHashMatch(passcode, claimedPasscodeSalt, claimedPasscodeHash)) {
      return res.status(401).json({ error: 'Incorrect administrator passcode.' });
    }
    return res.json({
      verified: true,
      adminSessionToken: signAdminSession(caller.uid, caller.email),
    });
  });

  // Allow setting a first-run trigger code inside Admin Panel when env var is unset
  app.post('/api/admin/set-trigger-code', async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller || !caller.isEligibleAdmin) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const sessionHeader = req.headers['x-admin-session'];
    if (!verifyAdminSession(typeof sessionHeader === 'string' ? sessionHeader : undefined, caller.uid)) {
      return res.status(403).json({ error: 'Admin passcode verification required.' });
    }
    if (process.env.ADMIN_TRIGGER_CODE && process.env.ADMIN_TRIGGER_CODE.trim()) {
      return res.status(400).json({ error: 'ADMIN_TRIGGER_CODE is managed via server environment secrets.' });
    }
    const parsed = TriggerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid trigger phrase.' });
    }
    const hashed = hashSecret(parsed.data.phrase.trim());
    claimedTriggerSalt = hashed.salt;
    claimedTriggerHash = hashed.hash;
    res.json({ saved: true });
  });

  // Analyze Food handler (mounted at both /api/analyze-food and /api/ai/analyze-food)
  const analyzeFoodHandler: express.RequestHandler = async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;

    const parsed = AnalyzeFoodSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid analysis request payload.' });
    }

    const {
      mode,
      lang,
      foodName,
      description,
      weightG,
      portionMultiplier,
      imageBase64,
      imageMimeType,
      preferredModel,
    } = parsed.data;

    const imgCheck = validateImagePayload(imageBase64, imageMimeType);
    if (!imgCheck.ok) {
      return res.status(400).json({ error: imgCheck.error });
    }
    if (mode === 'photo' && !imageBase64) {
      return res.status(400).json({ error: 'Image data is required for photo analysis.' });
    }

    try {
      const ai = getAiClient();
      const model = preferredModel || DEFAULT_AI_MODEL;
      const isAr = lang === 'ar';

      const systemInstruction = `You are a careful, transparent food nutrition estimation engine for CALORIE FAST | كالوري فاست.
Respond in ${isAr ? 'Arabic (using familiar Egyptian & Arabic dish names when applicable)' : 'English'}.
Rules:
1. If the image does NOT contain clear food or is too blurry, set isFood to false, confidenceLevel to "low", explain in confidenceReason, and leave ingredients empty with 0 nutrition.
2. NEVER claim photos determine exact weight. Always return realistic min/max weight ranges (minWeightG, maxWeightG), calorie ranges (minCalories, maxCalories), and uncertaintyPercent (integer 10-60).
3. Detect multiple dishes when present (e.g., plate + side salad + bread + sauce).
4. Identify probable cookingMethod (one of: grilled, boiled, steamed, baked, sauteed, fried, raw, mixed) and note visible oils/ghee/butter/tahini/sauces in visibleAddOns.
5. Clearly separate detectedFromModel, userInputs, estimatedNotes, and databaseMatchedNotes (e.g., USDA FoodData Central or regional composite reference).
6. category must be one of: egyptian, fruits, vegetables, meat, poultry, fish, grains, bakery, beverages, sweets, fast_food, dairy.
7. Apply portion multiplier ${portionMultiplier || 1} if provided.`;

      const schema = {
        type: 'object',
        properties: {
          isFood: { type: 'boolean' },
          name: { type: 'string' },
          description: { type: 'string' },
          category: { type: 'string' },
          cookingMethod: {
            type: 'string',
            enum: ['grilled', 'boiled', 'steamed', 'baked', 'sauteed', 'fried', 'raw', 'mixed'],
          },
          visibleAddOns: { type: 'array', items: { type: 'string' } },
          confidenceLevel: { type: 'string', enum: ['high', 'medium', 'low'] },
          confidenceReason: { type: 'string' },
          uncertaintyPercent: { type: 'number' },
          minWeightG: { type: 'number' },
          maxWeightG: { type: 'number' },
          minCalories: { type: 'number' },
          maxCalories: { type: 'number' },
          disclaimer: { type: 'string' },
          detectedFromModel: { type: 'array', items: { type: 'string' } },
          userInputs: { type: 'array', items: { type: 'string' } },
          estimatedNotes: { type: 'array', items: { type: 'string' } },
          databaseMatchedNotes: { type: 'array', items: { type: 'string' } },
          totalWeightG: { type: 'number' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          fiber: { type: 'number' },
          sugar: { type: 'number' },
          sodiumMg: { type: 'number' },
          ingredients: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                weightG: { type: 'number' },
                preparation: { type: 'string' },
                calories: { type: 'number' },
                protein: { type: 'number' },
                carbs: { type: 'number' },
                fat: { type: 'number' },
                fiber: { type: 'number' },
                sugar: { type: 'number' },
                sodiumMg: { type: 'number' },
                source: { type: 'string', enum: ['model_detected', 'user_input', 'estimated', 'database'] },
              },
              required: ['name', 'weightG', 'calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodiumMg'],
            },
          },
        },
        required: [
          'isFood',
          'name',
          'description',
          'category',
          'cookingMethod',
          'visibleAddOns',
          'confidenceLevel',
          'confidenceReason',
          'uncertaintyPercent',
          'minWeightG',
          'maxWeightG',
          'minCalories',
          'maxCalories',
          'disclaimer',
          'detectedFromModel',
          'userInputs',
          'estimatedNotes',
          'databaseMatchedNotes',
          'totalWeightG',
          'calories',
          'protein',
          'carbs',
          'fat',
          'fiber',
          'sugar',
          'sodiumMg',
          'ingredients',
        ],
      };

      let promptText = '';
      if (mode === 'photo') {
        promptText = isAr
          ? `حلل صورة الطعام هذه وقدّر الأطباق والمكونات وطريقة الطهي والإضافات الظاهرة والأوزان التقديرية (أدنى/أقصى) ونطاق السعرات.${foodName ? ` اسم إضافي: ${foodName}.` : ''}${description ? ` وصف: ${description}.` : ''}${weightG ? ` وزن تقريبي: ${weightG} جم.` : ''}`
          : `Analyze this food photo and estimate dishes, ingredients, cooking method, visible add-ons, min/max weight range, and calorie range.${foodName ? ` Hint: ${foodName}.` : ''}${description ? ` Notes: ${description}.` : ''}${weightG ? ` Approx weight: ${weightG}g.` : ''}`;
      } else if (mode === 'description') {
        promptText = isAr
          ? `حلل وصف الوجبة التالي وقدّر المكونات وطريقة الطهي ونطاق الوزن والسعرات: ${description}${weightG ? ` (الوزن الإجمالي التقريبي: ${weightG} جم)` : ''}`
          : `Analyze this meal description and estimate ingredients, cooking method, weight range, and calorie range: ${description}${weightG ? ` (Approx total weight: ${weightG}g)` : ''}`;
      } else {
        promptText = isAr
          ? `قدّر القيم الغذائية للطعام التالي بناءً على الوزن المدخل:\nالطعام: ${foodName}\nالوزن: ${weightG || 100} جم\n${description ? `التحضير: ${description}` : ''}`
          : `Estimate nutrition for:\nFood: ${foodName}\nWeight: ${weightG || 100}g\n${description ? `Preparation: ${description}` : ''}`;
      }

      const inputContent =
        mode === 'photo' && imageBase64 && imageMimeType
          ? [
              { type: 'image' as const, mime_type: imageMimeType, data: imageBase64 },
              { type: 'text' as const, text: promptText },
            ]
          : promptText;

      const interaction = await ai.interactions.create({
        model,
        input: inputContent,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) return res.status(502).json({ error: 'Model returned an empty response.' });
      res.json({ result: JSON.parse(rawText), modelUsed: model });
    } catch (err) {
      handleGeminiError(err, res);
    }
  };
  app.post('/api/analyze-food', analyzeFoodHandler);
  app.post('/api/ai/analyze-food', analyzeFoodHandler);

  // Read Nutrition Label handler
  const readLabelHandler: express.RequestHandler = async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;

    const parsed = AnalyzeLabelSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid label image request.' });
    const { lang, imageBase64, imageMimeType } = parsed.data;
    const imgCheck = validateImagePayload(imageBase64, imageMimeType);
    if (!imgCheck.ok) return res.status(400).json({ error: imgCheck.error });

    try {
      const ai = getAiClient();
      const isAr = lang === 'ar';
      const schema = {
        type: 'object',
        properties: {
          productName: { type: 'string' },
          servingSize: { type: 'string' },
          calories: { type: 'number' },
          fat: { type: 'number' },
          saturatedFat: { type: 'number' },
          carbs: { type: 'number' },
          sugar: { type: 'number' },
          protein: { type: 'number' },
          fiber: { type: 'number' },
          sodiumMg: { type: 'number' },
          notes: { type: 'string' },
        },
        required: [
          'productName',
          'servingSize',
          'calories',
          'fat',
          'saturatedFat',
          'carbs',
          'sugar',
          'protein',
          'fiber',
          'sodiumMg',
          'notes',
        ],
      };

      const interaction = await ai.interactions.create({
        model: DEFAULT_AI_MODEL,
        input: [
          { type: 'image', mime_type: imageMimeType, data: imageBase64 },
          {
            type: 'text',
            text: isAr
              ? 'اقرأ الملصق الغذائي واستخرج القيم بدقة. إذا لم تكن القيمة مرئية ضع 0 واذكر ذلك في الملاحظات.'
              : 'Read this nutrition facts label accurately. If a value is unreadable or missing, set 0 and note it.',
          },
        ],
        system_instruction: 'Never fabricate unreadable label values. Clearly mention missing values in notes.',
        generation_config: { thinking_level: 'low' },
        response_format: { type: 'text', mime_type: 'application/json', schema },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) return res.status(502).json({ error: 'Empty OCR response.' });
      res.json({ result: JSON.parse(rawText) });
    } catch (err) {
      handleGeminiError(err, res);
    }
  };
  app.post('/api/read-label', readLabelHandler);
  app.post('/api/ai/analyze-label', readLabelHandler);

  // Open Food Facts Barcode Lookup (SSRF-safe numeric barcode allowlist)
  app.post('/api/barcode-lookup', async (req, res) => {
    const parsed = BarcodeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Barcode must contain 4 to 20 digits.' });
    }
    const code = parsed.data.barcode;
    try {
      const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const offResp = await fetch(url, {
        headers: { 'User-Agent': 'CalorieFastApp/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!offResp.ok) {
        return res.json({ found: false });
      }
      const data = await offResp.json() as {
        status?: number;
        product?: {
          product_name?: string;
          product_name_ar?: string;
          brands?: string;
          serving_size?: string;
          ingredients_text?: string;
          image_small_url?: string;
          nutriments?: Record<string, number | undefined>;
        };
      };
      if (data.status !== 1 || !data.product) {
        return res.json({ found: false });
      }
      const p = data.product;
      const n = p.nutriments || {};
      const sodiumG = Number(n.sodium_100g ?? 0);
      const safeImageUrl =
        typeof p.image_small_url === 'string' && p.image_small_url.startsWith('https://')
          ? p.image_small_url
          : '';
      res.json({
        found: true,
        product: {
          barcode: code,
          name: p.product_name_ar || p.product_name || 'Product',
          brand: p.brands || '',
          servingSize: p.serving_size || '100g',
          ingredients: p.ingredients_text || '',
          imageUrl: safeImageUrl,
          caloriesPer100g: Math.round(Number(n['energy-kcal_100g'] ?? 0)),
          proteinPer100g: Math.round(Number(n.proteins_100g ?? 0) * 10) / 10,
          carbsPer100g: Math.round(Number(n.carbohydrates_100g ?? 0) * 10) / 10,
          fatPer100g: Math.round(Number(n.fat_100g ?? 0) * 10) / 10,
          fiberPer100g: Math.round(Number(n.fiber_100g ?? 0) * 10) / 10,
          sugarPer100g: Math.round(Number(n.sugars_100g ?? 0) * 10) / 10,
          sodiumMgPer100g: Math.round(sodiumG * 1000),
          source: 'Open Food Facts',
        },
      });
    } catch {
      res.json({ found: false, networkError: true });
    }
  });

  // Corrections endpoint (validates payload; client also writes to Firestore `corrections` for admin review)
  app.post('/api/corrections', async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;
    const parsed = CorrectionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid correction payload.' });
    }
    res.json({ accepted: true, status: 'pending_review', submittedBy: caller.uid });
  });

  // Nutrition Assistant handler
  const assistantHandler: express.RequestHandler = async (req, res) => {
    const caller = await requireAuth(req, res);
    if (!caller) return;
    const parsed = AssistantSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid chat message.' });
    const { lang, message, history } = parsed.data;
    const isAr = lang === 'ar';

    try {
      const ai = getAiClient();
      const systemInstruction = isAr
        ? `أنت المساعد الغذائي التثقيفي داخل CALORIE FAST | كالوري فاست.
مهامك: شرح القيم الغذائية والمكونات، توضيح نتائج التحليل وقراءة الملصقات، اقتراح وصفات متوازنة ومقارنة الأطعمة.
قيود إلزامية: لا تقدم أي تشخيص طبي أو علاج أو خطط لتقييد الطعام أو خسارة الوزن.`
        : `You are the bilingual educational nutrition assistant for CALORIE FAST.
Your role: explain nutrition values, ingredients, analysis results, nutrition labels, and balanced recipe ideas.
Strict boundaries: never provide medical diagnoses, treatments, restrictive diets, or weight-loss prescriptions.`;

      const inputParts: Array<{ type: 'user_input' | 'model_output'; content: Array<{ type: 'text'; text: string }> }> = [];
      for (const h of (history || []).slice(-8)) {
        inputParts.push({
          type: h.role === 'user' ? 'user_input' : 'model_output',
          content: [{ type: 'text', text: h.text }],
        });
      }
      inputParts.push({ type: 'user_input', content: [{ type: 'text', text: message }] });

      const interaction = await ai.interactions.create({
        model: DEFAULT_AI_MODEL,
        input: inputParts,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      res.json({ reply: interaction.output_text || '' });
    } catch (err) {
      handleGeminiError(err, res);
    }
  };
  app.post('/api/nutrition-assistant', assistantHandler);
  app.post('/api/ai/assistant', assistantHandler);

  // Vite dev middleware or static dist + SPA fallback
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    // Vite 8 injects /@vite/client and unconditionally opens a WebSocket to port 24678
    // in middlewareMode even when hmr/ws are false. Serve a safe HMR-disabled shim
    // with the exact exports required by CSS injection, React Refresh, and dev modules.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    decline: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CALORIE FAST server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

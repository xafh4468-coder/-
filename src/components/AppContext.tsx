import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, sendEmailVerification, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, getAuthHeaders, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import { BUILT_IN_FOODS } from '../shared/nutritionDatabase';
import {
  ALL_ROUTES,
  type AdminStatus,
  type AppRoute,
  type AppSettingsPublic,
  type FavoriteItem,
  type FoodItem,
  type Language,
  type MealRecord,
  type NotificationItem,
  type ScanHistoryItem,
  type ThemeMode,
  type ToastNotice,
  type UserProfile,
  type UserRecipeItem,
} from '../shared/types';

function readInitialRoute(): AppRoute {
  const p = window.location.pathname as AppRoute;
  return ALL_ROUTES.includes(p) ? p : '/';
}

interface AppContextValue {
  route: AppRoute;
  navigate: (r: AppRoute) => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  user: User | null;
  authReady: boolean;
  emailVerified: boolean;
  profile: UserProfile | null;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  refreshAuthUser: () => Promise<void>;
  resendVerification: () => Promise<void>;
  logout: () => Promise<void>;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  profileSetupOpen: boolean;
  openProfileSetup: () => void;
  closeProfileSetup: () => void;
  // Admin state (session token strictly in React memory — never localStorage)
  adminStatus: AdminStatus | null;
  isEligibleAdmin: boolean;
  isAdminUnlocked: boolean;
  adminSessionToken: string;
  unlockAdminByTrigger: () => void;
  setVerifiedAdminSession: (token: string) => void;
  lockAdminSession: () => void;
  refreshAdminStatus: () => Promise<void>;
  // Data
  publicSettings: AppSettingsPublic;
  foods: FoodItem[];
  firestoreFoods: FoodItem[];
  meals: MealRecord[];
  favorites: FavoriteItem[];
  notifications: NotificationItem[];
  scanHistory: ScanHistoryItem[];
  userRecipes: UserRecipeItem[];
  unreadNotificationsCount: number;
  // Toasts
  toasts: ToastNotice[];
  notify: (type: ToastNotice['type'], text: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() => readInitialRoute());
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('cf_lang');
    return saved === 'en' ? 'en' : 'ar';
  });
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('cf_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileSetupOpen, setProfileSetupOpen] = useState(false);

  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [adminUnlockedByTrigger, setAdminUnlockedByTrigger] = useState(false);
  const [adminSessionToken, setAdminSessionToken] = useState('');

  const [publicSettings, setPublicSettings] = useState<AppSettingsPublic>({});
  const [firestoreFoods, setFirestoreFoods] = useState<FoodItem[]>([]);
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [userRecipes, setUserRecipes] = useState<UserRecipeItem[]>([]);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const notify = useCallback((type: ToastNotice['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((r: AppRoute) => {
    setRoute(r);
    if (window.location.pathname !== r) {
      window.history.pushState({}, '', r);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(readInitialRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('cf_lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('cf_theme', theme);
  }, [theme]);

  useEffect(() => {
    void testConnection();
  }, []);

  const refreshAdminStatus = useCallback(async (overrideToken?: string) => {
    if (!auth.currentUser) {
      setAdminStatus(null);
      return;
    }
    try {
      const headers = await getAuthHeaders();
      if (overrideToken) {
        headers['x-admin-session'] = overrideToken;
      } else if (adminSessionToken) {
        headers['x-admin-session'] = adminSessionToken;
      }
      const resp = await fetch('/api/admin/status', { headers });
      if (!resp.ok) {
        setAdminStatus(null);
        return;
      }
      const data = (await resp.json()) as AdminStatus;
      setAdminStatus(data);
    } catch {
      setAdminStatus(null);
    }
  }, [adminSessionToken]);

  // Auth listener & profile hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAdminSessionToken('');
      setAdminUnlockedByTrigger(false);
      if (!u) {
        setProfile(null);
        setAdminStatus(null);
        setMeals([]);
        setFavorites([]);
        setNotifications([]);
        setScanHistory([]);
        setUserRecipes([]);
        setAuthReady(true);
        return;
      }

      try {
        const ref = doc(db, 'users', u.uid);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          const newProfile: UserProfile = {
            uid: u.uid,
            displayName: (u.displayName || u.email?.split('@')[0] || 'User').slice(0, 100),
            email: (u.email || '').slice(0, 200),
            photoURL: u.photoURL && u.photoURL.startsWith('https://') ? u.photoURL : '',
            language: lang,
            theme,
            privacyShareUsage: true,
            consentSaveImages: false,
            notifySystem: true,
            notifyUpdates: true,
            notifySupport: true,
            notifyAccount: true,
            profileCompleted: false,
            accountStatus: 'active',
            subscriptionPlan: 'free',
          };
          await setDoc(ref, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
        } else {
          const data = snap.data() as UserProfile;
          setProfile(data);
          if (data.language) setLangState(data.language);
          if (data.theme) setThemeState(data.theme);
        }
      } catch {
        // Keep user signed in even if profile fetch hits offline/rules temporarily
      }

      await refreshAdminStatus();
      setAuthReady(true);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Public settings & admin-published foods
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'app_settings', 'public'),
      (snap) => {
        if (snap.exists()) {
          setPublicSettings(snap.data() as AppSettingsPublic);
        }
      },
      () => {}
    );

    const foodsQ = query(collection(db, 'food_items'), where('published', '==', true), limit(150));
    const unsubFoods = onSnapshot(
      foodsQ,
      (snap) => {
        const items: FoodItem[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FoodItem, 'id'>),
        }));
        setFirestoreFoods(items);
      },
      () => {}
    );

    return () => {
      unsubSettings();
      unsubFoods();
    };
  }, []);

  // User-isolated live subscriptions
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;

    const unsubMeals = onSnapshot(
      query(collection(db, 'meals'), where('userId', '==', uid), limit(200)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MealRecord, 'id'>) }));
        list.sort((a, b) => (b.mealDate + (b.mealTime || '')).localeCompare(a.mealDate + (a.mealTime || '')));
        setMeals(list);
      },
      (err) => {
        console.warn('meals listener:', err.message);
      }
    );

    const unsubFavs = onSnapshot(
      query(collection(db, 'favorites'), where('userId', '==', uid), limit(150)),
      (snap) => {
        setFavorites(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FavoriteItem, 'id'>) })));
      },
      () => {}
    );

    const unsubNotifs = onSnapshot(
      query(collection(db, 'notifications'), where('userId', 'in', [uid, 'all']), limit(50)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }));
        setNotifications(list);
      },
      () => {}
    );

    const unsubScans = onSnapshot(
      query(collection(db, 'scan_history'), where('userId', '==', uid), limit(60)),
      (snap) => {
        setScanHistory(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ScanHistoryItem, 'id'>) })));
      },
      () => {}
    );

    const unsubUserRecipes = onSnapshot(
      query(collection(db, 'user_recipes'), where('userId', '==', uid), limit(60)),
      (snap) => {
        setUserRecipes(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserRecipeItem, 'id'>) })));
      },
      () => {}
    );

    return () => {
      unsubMeals();
      unsubFavs();
      unsubNotifs();
      unsubScans();
      unsubUserRecipes();
    };
  }, [user]);

  const setLang = useCallback(
    (l: Language) => {
      setLangState(l);
      if (user) {
        updateDoc(doc(db, 'users', user.uid), { language: l, updatedAt: serverTimestamp() }).catch(() => {});
      }
    },
    [user]
  );

  const setTheme = useCallback(
    (t: ThemeMode) => {
      setThemeState(t);
      if (user) {
        updateDoc(doc(db, 'users', user.uid), { theme: t, updatedAt: serverTimestamp() }).catch(() => {});
      }
    },
    [user]
  );

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, ...patch } : null));
        notify('success', lang === 'ar' ? 'تم تحديث بيانات الحساب.' : 'Profile updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, lang, notify]
  );

  const refreshAuthUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setUser(auth.currentUser);
    await refreshAdminStatus();
  }, [refreshAdminStatus]);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      notify(
        'success',
        lang === 'ar' ? 'تم إرسال رابط التأكيد إلى بريدك.' : 'Verification email sent.'
      );
    } catch {
      notify(
        'error',
        lang === 'ar' ? 'تعذر إرسال الرابط حالياً، حاول لاحقاً.' : 'Could not send email right now.'
      );
    }
  }, [lang, notify]);

  const logout = useCallback(async () => {
    setAdminSessionToken('');
    setAdminUnlockedByTrigger(false);
    await signOut(auth);
    navigate('/');
    notify('info', lang === 'ar' ? 'تم تسجيل الخروج.' : 'Signed out.');
  }, [lang, navigate, notify]);

  const unlockAdminByTrigger = useCallback(() => {
    setAdminUnlockedByTrigger(true);
  }, []);

  const setVerifiedAdminSession = useCallback(
    (token: string) => {
      setAdminSessionToken(token);
      setAdminUnlockedByTrigger(true);
      void refreshAdminStatus(token);
    },
    [refreshAdminStatus]
  );

  const lockAdminSession = useCallback(() => {
    setAdminSessionToken('');
    setAdminUnlockedByTrigger(false);
    if (route === '/admin') navigate('/');
  }, [route, navigate]);

  // Combine 108 built-in foods + admin Firestore foods (admin overrides same id)
  const foods = useMemo(() => {
    const map = new Map<string, FoodItem>();
    for (const f of BUILT_IN_FOODS) {
      map.set(f.id || f.nameEn, f);
    }
    for (const f of firestoreFoods) {
      map.set(f.id || f.nameEn, f);
    }
    return Array.from(map.values());
  }, [firestoreFoods]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const isEligibleAdmin = Boolean(adminStatus?.isEligibleAdmin);
  const isAdminUnlocked = isEligibleAdmin && adminUnlockedByTrigger;
  const emailVerified = Boolean(user?.emailVerified);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        lang,
        setLang,
        theme,
        setTheme,
        user,
        authReady,
        emailVerified,
        profile,
        updateUserProfile,
        refreshAuthUser,
        resendVerification,
        logout,
        authModalOpen,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        profileSetupOpen,
        openProfileSetup: () => setProfileSetupOpen(true),
        closeProfileSetup: () => setProfileSetupOpen(false),
        adminStatus,
        isEligibleAdmin,
        isAdminUnlocked,
        adminSessionToken,
        unlockAdminByTrigger,
        setVerifiedAdminSession,
        lockAdminSession,
        refreshAdminStatus: () => refreshAdminStatus(),
        publicSettings,
        foods,
        firestoreFoods,
        meals,
        favorites,
        notifications,
        scanHistory,
        userRecipes,
        unreadNotificationsCount,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

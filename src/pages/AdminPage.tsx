import React, { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query } from 'firebase/firestore';
import {
  ShieldCheck,
  LayoutDashboard,
  AlertTriangle,
  Star,
  Users,
  Database,
  ChefHat,
  Edit3,
  LifeBuoy,
  MessageSquare,
  Bell,
  Settings,
  KeyRound,
  History,
  Lock,
} from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { AdminLoginPage } from '../components/AdminLoginPage';
import { AdminCatalogTabs } from '../components/admin/AdminCatalogTabs';
import { AdminCommunityOpsTabs } from '../components/admin/AdminCommunityOpsTabs';
import { AdminGovernanceTabs } from '../components/admin/AdminGovernanceTabs';
import { tr } from '../lib/i18n';
import type {
  ActivityLog,
  AdminRecord,
  CommunityPostItem,
  CorrectionItem,
  IssueItem,
  RecipeItem,
  ReviewItem,
  SupportTicket,
  UserProfile,
} from '../shared/types';

type AdminTab =
  | 'overview'
  | 'issues'
  | 'reviews'
  | 'corrections'
  | 'users'
  | 'foods'
  | 'recipes'
  | 'support'
  | 'community'
  | 'broadcast'
  | 'settings'
  | 'admins'
  | 'logs';

export const AdminPage: React.FC = () => {
  const {
    lang,
    user,
    isEligibleAdmin,
    adminStatus,
    adminSessionToken,
    setVerifiedAdminSession,
    lockAdminSession,
    firestoreFoods,
    publicSettings,
    navigate,
    notify,
    openAuthModal,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [corrections, setCorrections] = useState<CorrectionItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (!isEligibleAdmin || !adminSessionToken) return;
    const unsubs = [
      onSnapshot(query(collection(db, 'users'), limit(100)), (s) => setUsers(s.docs.map((d) => d.data() as UserProfile)), () => {}),
      onSnapshot(query(collection(db, 'reviews'), limit(100)), (s) => setReviews(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) }))), () => {}),
      onSnapshot(query(collection(db, 'issues'), limit(100)), (s) => setIssues(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<IssueItem, 'id'>) }))), () => {}),
      onSnapshot(query(collection(db, 'corrections'), limit(100)), (s) => setCorrections(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CorrectionItem, 'id'>) }))), () => {}),
      onSnapshot(query(collection(db, 'support_tickets'), limit(100)), (s) => setTickets(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicket, 'id'>) }))), () => {}),
      onSnapshot(query(collection(db, 'community_posts'), limit(100)), (s) => setPosts(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommunityPostItem, 'id'>) }))), () => {}),
      onSnapshot(query(collection(db, 'recipes'), limit(60)), (s) => setRecipes(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RecipeItem, 'id'>) }))), () => {}),
      onSnapshot(query(collection(db, 'admins'), limit(30)), (s) => setAdmins(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminRecord, 'id'>) }))), () => {}),
      onSnapshot(query(collection(db, 'activity_logs'), limit(100)), (s) => setLogs(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }))), () => {}),
    ];
    return () => unsubs.forEach((u) => u());
  }, [isEligibleAdmin, adminSessionToken]);

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="max-w-sm w-full rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 p-8 text-center space-y-4">
          <Lock className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-lg font-bold">{tr(lang, 'صفحة غير متاحة', 'Page Restricted')}</h1>
          <button type="button" onClick={openAuthModal} className="px-5 py-2.5 rounded-xl bg-[#176B45] text-white text-sm font-bold">
            {tr(lang, 'تسجيل الدخول', 'Sign In')}
          </button>
        </div>
      </div>
    );
  }

  if (!isEligibleAdmin) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="max-w-sm w-full rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200 dark:border-emerald-950 p-8 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="text-lg font-bold">{tr(lang, 'غير مصرح بالدخول', 'Unauthorized Access')}</h1>
          <p className="text-xs text-slate-500">{tr(lang, 'هذا الحساب لا يمتلك صلاحيات المدير.', 'This account is not authorized for administrator access.')}</p>
          <button type="button" onClick={() => navigate('/')} className="px-5 py-2 rounded-xl bg-[#176B45] text-white text-xs font-bold">
            {tr(lang, 'العودة للرئيسية', 'Back Home')}
          </button>
        </div>
      </div>
    );
  }

  // Passcode Gate before displaying Admin Panel content
  if (!adminSessionToken) {
    return (
      <AdminLoginPage
        lang={lang}
        userEmail={user.email || ''}
        adminStatus={adminStatus}
        onVerified={(token) => {
          setVerifiedAdminSession(token);
          notify('success', tr(lang, 'مرحباً بك في لوحة التحكم الكاملة.', 'Admin session verified.'));
        }}
        onBack={() => navigate('/')}
      />
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; count?: number }[] = [
    { id: 'overview', label: tr(lang, 'نظرة عامة', 'Overview'), icon: LayoutDashboard },
    { id: 'issues', label: tr(lang, 'المشكلات (سري)', 'Issues'), icon: AlertTriangle, count: issues.filter((i) => i.status === 'open').length },
    { id: 'reviews', label: tr(lang, 'التقييمات', 'Reviews'), icon: Star, count: reviews.length },
    { id: 'corrections', label: tr(lang, 'تصحيحات AI', 'Corrections'), icon: Edit3, count: corrections.filter((c) => c.status === 'pending').length },
    { id: 'users', label: tr(lang, 'المستخدمون', 'Users'), icon: Users, count: users.length },
    { id: 'foods', label: tr(lang, 'الأطعمة', 'Foods'), icon: Database, count: firestoreFoods.length },
    { id: 'recipes', label: tr(lang, 'الوصفات', 'Recipes'), icon: ChefHat, count: recipes.length },
    { id: 'support', label: tr(lang, 'الدعم', 'Support'), icon: LifeBuoy, count: tickets.filter((t) => t.status === 'open').length },
    { id: 'community', label: tr(lang, 'المجتمع', 'Community'), icon: MessageSquare, count: posts.length },
    { id: 'broadcast', label: tr(lang, 'بث إشعار', 'Broadcast'), icon: Bell },
    { id: 'settings', label: tr(lang, 'إعدادات النظام', 'System CMS'), icon: Settings },
    { id: 'admins', label: tr(lang, 'المديرون', 'Admins'), icon: KeyRound },
    { id: 'logs', label: tr(lang, 'سجل النشاط', 'Audit Logs'), icon: History },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#176B45] dark:text-[#55C98B]" />
            {tr(lang, 'لوحة تحكم المدير المتكاملة', 'Full Admin Control Panel')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5" dir="ltr">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={lockAdminSession}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40"
        >
          <Lock className="w-3.5 h-3.5" />
          {tr(lang, 'قفل الجلسة وإخفاء اللوحة', 'Lock & Hide Panel')}
        </button>
      </div>

      {/* Horizontal Scrollable Admin Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                active
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : 'bg-white dark:bg-[#14201A] border-slate-200 dark:border-emerald-950 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className={`px-1.5 rounded-full text-[10px] tabular-nums ${active ? 'bg-white/25' : 'bg-[#F4A340]/20 text-amber-800 dark:text-[#F4A340]'}`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-5">
        {tab === 'overview' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { label: tr(lang, 'المستخدمون', 'Users'), val: users.length },
              { label: tr(lang, 'بلاغات مفتوحة', 'Open Issues'), val: issues.filter((i) => i.status === 'open').length, warn: true },
              { label: tr(lang, 'التقييمات العامة', 'Public Reviews'), val: reviews.length },
              { label: tr(lang, 'تصحيحات معلقة', 'Pending Corrections'), val: corrections.filter((c) => c.status === 'pending').length },
              { label: tr(lang, 'تذاكر الدعم', 'Support Tickets'), val: tickets.length },
              { label: tr(lang, 'منشورات المجتمع', 'Community Posts'), val: posts.length },
              { label: tr(lang, 'أطعمة Firestore', 'Firestore Foods'), val: firestoreFoods.length },
              { label: tr(lang, 'سجلات النشاط', 'Audit Logs'), val: logs.length },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl bg-[#F5F8F6] dark:bg-[#0C1410] p-4">
                <div className="text-xs text-slate-500">{kpi.label}</div>
                <div className={`text-2xl font-bold tabular-nums mt-1 ${kpi.warn ? 'text-[#F4A340]' : 'text-[#176B45] dark:text-[#55C98B]'}`}>
                  {kpi.val}
                </div>
              </div>
            ))}
          </div>
        )}

        {(tab === 'foods' || tab === 'recipes' || tab === 'corrections') && (
          <AdminCatalogTabs
            lang={lang}
            adminUid={user.uid}
            adminEmail={user.email || ''}
            tab={tab}
            firestoreFoods={firestoreFoods}
            recipes={recipes}
            corrections={corrections}
            notify={notify}
          />
        )}

        {(tab === 'issues' || tab === 'reviews' || tab === 'support' || tab === 'community' || tab === 'broadcast') && (
          <AdminCommunityOpsTabs
            lang={lang}
            adminUid={user.uid}
            adminEmail={user.email || ''}
            tab={tab}
            reviews={reviews}
            issues={issues}
            tickets={tickets}
            posts={posts}
            notify={notify}
          />
        )}

        {(tab === 'users' || tab === 'settings' || tab === 'admins' || tab === 'logs') && (
          <AdminGovernanceTabs
            lang={lang}
            adminUid={user.uid}
            adminEmail={user.email || ''}
            adminSessionToken={adminSessionToken}
            tab={tab}
            users={users}
            admins={admins}
            logs={logs}
            publicSettings={publicSettings}
            notify={notify}
          />
        )}
      </div>
    </div>
  );
};

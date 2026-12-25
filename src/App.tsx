import React, { useState } from 'react';
import { AppProvider, useApp } from './components/AppContext';
import { AppShell } from './components/AppShell';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProfileSetupModal } from './components/ProfileSetupModal';
import { SplashScreen } from './components/SplashScreen';
import { ToastBar } from './components/ToastBar';

import { HomePage } from './pages/HomePage';
import { ScannerPage } from './pages/ScannerPage';
import { DiaryPage } from './pages/DiaryPage';
import { SearchPage } from './pages/SearchPage';
import { FavoritesAndScansPage } from './pages/FavoritesAndScansPage';
import { RecipesUnifiedPage } from './pages/RecipesUnifiedPage';
import { ComparePage } from './pages/ComparePage';
import { AssistantChatPage } from './pages/AssistantChatPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { CommunityPage } from './pages/CommunityPage';
import { PlansPage } from './pages/PlansPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { IssuesPage } from './pages/IssuesPage';
import { SupportCenterPage } from './pages/SupportCenterPage';
import { NotificationsCenterPage } from './pages/NotificationsCenterPage';
import { ProfileCenterPage } from './pages/ProfileCenterPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';

const AppRouter: React.FC = () => {
  const {
    route,
    lang,
    profile,
    updateUserProfile,
    authModalOpen,
    closeAuthModal,
    profileSetupOpen,
    closeProfileSetup,
    toasts,
    dismissToast,
  } = useApp();

  const [splashDone, setSplashDone] = useState(false);

  const renderPage = () => {
    switch (route) {
      case '/':
        return <HomePage />;
      case '/scanner':
        return <ScannerPage />;
      case '/diary':
        return <DiaryPage />;
      case '/search':
        return <SearchPage />;
      case '/favorites':
        return <FavoritesAndScansPage />;
      case '/recipes':
        return <RecipesUnifiedPage />;
      case '/compare':
        return <ComparePage />;
      case '/assistant':
        return <AssistantChatPage />;
      case '/statistics':
        return <StatisticsPage />;
      case '/community':
        return <CommunityPage />;
      case '/subscriptions':
        return <PlansPage />;
      case '/feedback':
        return <FeedbackPage />;
      case '/reviews':
        return <ReviewsPage />;
      case '/issues':
        return <IssuesPage />;
      case '/support':
        return <SupportCenterPage />;
      case '/notifications':
        return <NotificationsCenterPage />;
      case '/profile':
        return <ProfileCenterPage />;
      case '/settings':
        return <SettingsPage />;
      case '/admin':
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      {!splashDone && <SplashScreen lang={lang} onDone={() => setSplashDone(true)} />}
      <AppShell>{renderPage()}</AppShell>
      <AuthModal open={authModalOpen} onClose={closeAuthModal} lang={lang} />
      <ProfileSetupModal
        open={profileSetupOpen}
        lang={lang}
        profile={profile}
        onClose={closeProfileSetup}
        onSave={updateUserProfile}
      />
      <ToastBar toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}

import { useState } from 'react';
import { useTaskFlow } from './context/TaskFlowContext';
import { SignInPage } from './components/SignInPage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { TaskBoardView } from './components/TaskBoardView';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { NewTaskModal } from './components/NewTaskModal';
import { TaskDetailDrawer } from './components/TaskDetailDrawer';
import { CommandPalette } from './components/CommandPalette';

export function App() {
  const {
    auth,
    isLoadingAuth,
    isLoadingData,
    apiError,
    clearApiError,
    activeNav,
    toastMessage,
    pendingLocalMigrationCount,
    isMigratingLocal,
    migrateLocalTasks,
    dismissLocalMigration,
  } = useTaskFlow();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center gap-3 text-on-surface-variant">
        <div className="w-8 h-8 rounded-full border-2 border-primary-container border-t-transparent animate-spin" />
        <p className="font-label-md text-label-md">Restoring your TaskFlow session...</p>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <SignInPage />;
  }

  const renderMainView = () => {
    if (activeNav === 'overview') return <OverviewDashboard />;
    if (activeNav === 'calendar') return <CalendarView />;
    if (activeNav === 'settings') return <SettingsView />;
    return <TaskBoardView section={activeNav} />;
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 min-h-screen flex flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 w-full pt-16 bg-surface">
          {apiError && (
            <div className="mx-space-md lg:mx-space-lg mt-space-md px-4 py-3 rounded-xl bg-error-container text-on-error-container flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-[1.15rem]">error</span>
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                onClick={clearApiError}
                className="font-label-xs text-label-xs font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {pendingLocalMigrationCount > 0 && (
            <div className="mx-space-md lg:mx-space-lg mt-space-md px-4 py-3 rounded-xl bg-primary-fixed text-on-primary-fixed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-[1.2rem] text-primary">
                  cloud_upload
                </span>
                <span>
                  Found <strong>{pendingLocalMigrationCount}</strong> task(s) saved locally in this
                  browser. Would you like to import them into your account?
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  disabled={isMigratingLocal}
                  onClick={() => void migrateLocalTasks()}
                  className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold disabled:opacity-60"
                >
                  {isMigratingLocal ? 'Importing...' : 'Import Local Tasks'}
                </button>
                <button
                  type="button"
                  onClick={dismissLocalMigration}
                  className="px-3 py-1.5 rounded-lg bg-white/60 hover:bg-white text-on-surface font-label-sm text-label-sm font-medium"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {isLoadingData && (
            <div className="mx-space-md lg:mx-space-lg mt-space-md px-4 py-2 rounded-lg bg-surface-container-low text-on-surface-variant flex items-center gap-2 font-label-sm text-label-sm">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-primary-container border-t-transparent animate-spin" />
              <span>Syncing tasks and analytics with backend...</span>
            </div>
          )}

          {renderMainView()}
        </main>
      </div>

      <NewTaskModal />
      <TaskDetailDrawer />
      <CommandPalette />

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl flex items-center gap-2 font-label-md text-label-md">
          <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;

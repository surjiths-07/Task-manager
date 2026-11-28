import React, { useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning,';
  if (hour < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    settings,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    activeNav,
    setActiveNav,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    setSelectedTaskId,
    openNewTaskModal,
    setCommandPaletteOpen,
  } = useTaskFlow();

  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const firstName = settings.userName.split(' ')[0] || 'Alex';

  const handleToggleView = () => {
    const nextMode = viewMode === 'list' ? 'kanban' : 'list';
    setViewMode(nextMode);
    if (activeNav === 'overview' || activeNav === 'calendar' || activeNav === 'settings') {
      setActiveNav('my-tasks');
    }
  };

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-space-md lg:px-space-lg">
      <div className="flex items-center gap-space-sm">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined text-[1.3rem]">menu</span>
        </button>

        <div className="hidden sm:flex items-center gap-space-xs font-title-md text-title-md text-on-surface">
          <span className="text-on-surface-variant font-normal">{getGreeting()}</span>
          <span className="font-semibold text-on-surface">{firstName}</span>
          <span>👋</span>
        </div>
      </div>

      {/* Global Search / Command Palette Trigger */}
      <div className="flex-1 max-w-md mx-space-sm sm:mx-space-lg">
        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[1.25rem] pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, projects, codes..."
            className="w-full h-9 pl-9 pr-14 rounded-lg bg-surface-container-lowest font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 text-outline hover:text-on-surface"
              aria-label="Clear search"
            >
              <span className="material-symbols-outlined text-[1.05rem]">close</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="absolute right-2 px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-xs text-label-xs font-semibold hover:bg-primary-fixed hover:text-primary transition-colors"
              title="Open Command Palette"
            >
              ⌘K
            </button>
          )}
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-space-sm">
        <div className="hidden sm:flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="p-1 rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all"
            title="Command Palette (⌘K)"
          >
            <span className="material-symbols-outlined text-[1.25rem]">tune</span>
          </button>
          <button
            type="button"
            onClick={handleToggleView}
            className={`p-1 rounded-md transition-all ${
              viewMode === 'kanban'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
            title={viewMode === 'kanban' ? 'Switch to List View' : 'Switch to Kanban Board'}
          >
            <span className="material-symbols-outlined text-[1.25rem]">
              {viewMode === 'kanban' ? 'view_list' : 'grid_view'}
            </span>
          </button>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all flex items-center"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined text-[1.35rem]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-error" />
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setNotifOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-surface-container-lowest/95 backdrop-blur-xl border border-outline-variant/60 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.12)] z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-surface-container-high">
                  <div className="flex items-center gap-2">
                    <span className="font-title-md text-title-md text-on-surface">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-primary font-label-xs text-label-xs font-semibold">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="font-label-xs text-label-xs text-primary hover:underline font-semibold"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-surface-container-low">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.taskId) setSelectedTaskId(n.taskId);
                        setNotifOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors flex items-start gap-3 ${
                        n.read ? 'opacity-70' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                          n.read ? 'bg-outline-variant' : 'bg-primary-container'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-label-md text-label-md text-on-surface font-medium truncate">
                          {n.title}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-2">
                          {n.description}
                        </p>
                        <span className="font-label-xs text-label-xs text-outline mt-1 block">
                          {n.time}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => openNewTaskModal()}
          className="flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary font-label-md text-label-md font-medium shadow-[0_4px_14px_0_rgba(79,70,229,0.25)] hover:shadow-[0_6px_20px_0_rgba(79,70,229,0.35)] transition-all"
        >
          <span className="material-symbols-outlined text-[1.2rem]">add</span>
          <span className="hidden sm:inline">New Task</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('settings')}
          className="relative rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
          title="Workspace Settings"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-container to-secondary text-white font-bold text-xs flex items-center justify-center">
            {settings.userName
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
        </button>
      </div>
    </header>
  );
};

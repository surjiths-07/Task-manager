import React, { useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDateISO } from '../data/seedData';
import { NavSection } from '../types/taskflow';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const PROJECT_COLORS = ['#3525cd', '#712ae2', '#4edea3', '#4f46e5', '#f59e0b', '#e11d48'];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const {
    tasks,
    projects,
    settings,
    activeNav,
    setActiveNav,
    addProject,
    signOut,
    updateSettings,
  } = useTaskFlow();

  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjColor, setNewProjColor] = useState(PROJECT_COLORS[0]);

  const todayISO = formatDateISO(new Date());
  const myTasksCount = tasks.filter((t) => t.status !== 'completed').length;
  const todayCount = tasks.filter(
    (t) => t.status !== 'completed' && t.dueDate === todayISO
  ).length;

  const handleSelectNav = (nav: NavSection) => {
    setActiveNav(nav);
    onCloseMobile();
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    const proj = await addProject(newProjName, newProjColor, '');
    setNewProjName('');
    setIsAddingProject(false);
    if (proj) {
      handleSelectNav(`project:${proj.id}`);
    }
  };

  const navItemClass = (isActive: boolean) =>
    isActive
      ? 'group flex items-center justify-between px-space-sm py-2 rounded-lg transition-all bg-primary-container text-on-primary font-semibold shadow-[0_4px_12px_rgba(79,70,229,0.28)]'
      : 'group flex items-center justify-between px-space-sm py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all font-label-md text-label-md';

  const initials =
    settings.userName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'TF';

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-on-surface/30 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-surface-container-low shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between overflow-y-auto transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-16 px-space-md flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleSelectNav('overview')}
              className="flex items-center gap-space-sm text-left"
            >
              <BrandLogo className="w-8 h-8" />
              <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight">
                TaskFlow
              </span>
              <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary font-label-xs text-label-xs font-semibold">
                Pro
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
              aria-label="Close sidebar"
            >
              <span className="material-symbols-outlined text-[1.2rem]">close</span>
            </button>
          </div>

          {/* Workspace Nav */}
          <div className="px-space-md py-space-xs">
            <div className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold px-space-sm mb-space-xs">
              Workspace
            </div>
            <nav className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleSelectNav('overview')}
                className={navItemClass(activeNav === 'overview')}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[1.25rem]">
                    space_dashboard
                  </span>
                  <span>Overview</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectNav('my-tasks')}
                className={navItemClass(activeNav === 'my-tasks')}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[1.25rem]">check_circle</span>
                  <span>My Tasks</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-label-xs text-label-xs tabular-nums ${
                    activeNav === 'my-tasks'
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-container-highest text-on-surface-variant'
                  }`}
                >
                  {myTasksCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectNav('today')}
                className={navItemClass(activeNav === 'today')}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[1.25rem]">wb_sunny</span>
                  <span>Today</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-label-xs text-label-xs tabular-nums ${
                    activeNav === 'today'
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-container-highest text-on-surface-variant'
                  }`}
                >
                  {todayCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectNav('upcoming')}
                className={navItemClass(activeNav === 'upcoming')}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[1.25rem]">date_range</span>
                  <span>Upcoming</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectNav('completed')}
                className={navItemClass(activeNav === 'completed')}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[1.25rem]">task_alt</span>
                  <span>Completed</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Projects Section */}
          <div className="px-space-md py-space-xs mt-space-sm">
            <div className="flex items-center justify-between px-space-sm mb-space-xs">
              <span className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Projects
              </span>
              <button
                type="button"
                onClick={() => setIsAddingProject((v) => !v)}
                className="text-on-surface-variant hover:text-primary transition-colors flex items-center"
                title="New Project"
              >
                <span className="material-symbols-outlined text-[1.1rem]">
                  {isAddingProject ? 'close' : 'add'}
                </span>
              </button>
            </div>

            {isAddingProject && (
              <form
                onSubmit={handleCreateProject}
                className="mb-2 p-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/60 space-y-2"
              >
                <input
                  type="text"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="Project name..."
                  autoFocus
                  className="w-full h-8 px-2.5 rounded-md bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {PROJECT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewProjColor(c)}
                        className={`w-4 h-4 rounded-full transition-transform ${
                          newProjColor === c ? 'scale-125 ring-2 ring-primary ring-offset-1' : ''
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={`Select color ${c}`}
                      />
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded-md bg-primary-container text-on-primary font-label-xs text-label-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            <nav className="flex flex-col gap-1">
              {projects.map((proj) => {
                const isActive = activeNav === `project:${proj.id}`;
                const openCount = tasks.filter(
                  (t) => t.projectId === proj.id && t.status !== 'completed'
                ).length;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => handleSelectNav(`project:${proj.id}`)}
                    className={navItemClass(isActive)}
                  >
                    <div className="flex items-center gap-space-sm min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: isActive ? '#ffffff' : proj.color,
                        }}
                      />
                      <span className="truncate">{proj.name}</span>
                    </div>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActive ? 'text-white/80' : 'text-outline'
                      }`}
                    >
                      {openCount}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* System Section */}
          <div className="px-space-md py-space-xs mt-space-sm">
            <div className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold px-space-sm mb-space-xs">
              System
            </div>
            <nav className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleSelectNav('calendar')}
                className={navItemClass(activeNav === 'calendar')}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[1.25rem]">
                    calendar_month
                  </span>
                  <span>Calendar</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectNav('settings')}
                className={navItemClass(activeNav === 'settings')}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[1.25rem]">settings</span>
                  <span>Settings</span>
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Bottom Profile Card */}
        <div className="p-space-sm m-space-sm rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-space-sm">
            <div className="flex items-center gap-space-sm min-w-0">
              <div className="relative flex-shrink-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary-container to-secondary text-white font-bold text-xs flex items-center justify-center">
                  {initials}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-tertiary-fixed-dim ring-2 ring-surface-container-lowest" />
              </div>
              <div className="min-w-0 flex flex-col">
                <span className="font-title-md text-title-md text-on-surface truncate">
                  {settings.userName}
                </span>
                <span className="font-label-xs text-label-xs text-on-surface-variant truncate">
                  {settings.workspaceName}
                </span>
              </div>
            </div>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() =>
                  void updateSettings({
                    workspaceName:
                      settings.workspaceName === 'Linear Space'
                        ? 'Product Core'
                        : 'Linear Space',
                  })
                }
                className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all"
                title="Switch Workspace"
              >
                <span className="material-symbols-outlined text-[1.1rem]">unfold_more</span>
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                className="p-1 rounded-lg text-on-surface-variant hover:bg-error-container hover:text-error transition-all"
                title="Sign Out"
              >
                <span className="material-symbols-outlined text-[1.1rem]">logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

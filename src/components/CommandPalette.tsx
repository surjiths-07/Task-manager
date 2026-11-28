import React, { useEffect, useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { NavSection } from '../types/taskflow';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    tasks,
    projects,
    setActiveNav,
    setSelectedTaskId,
    openNewTaskModal,
    setViewMode,
  } = useTaskFlow();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const q = query.trim().toLowerCase();

  const quickActions: { label: string; icon: string; action: () => void }[] = [
    {
      label: 'Create New Task',
      icon: 'add_circle',
      action: () => {
        setCommandPaletteOpen(false);
        openNewTaskModal();
      },
    },
    {
      label: 'Go to Executive Overview',
      icon: 'space_dashboard',
      action: () => {
        setActiveNav('overview');
        setCommandPaletteOpen(false);
      },
    },
    {
      label: 'Open Kanban Board (My Tasks)',
      icon: 'view_kanban',
      action: () => {
        setViewMode('kanban');
        setActiveNav('my-tasks');
        setCommandPaletteOpen(false);
      },
    },
    {
      label: 'View Today Focus Queue',
      icon: 'wb_sunny',
      action: () => {
        setActiveNav('today');
        setCommandPaletteOpen(false);
      },
    },
    {
      label: 'Open Calendar Schedule',
      icon: 'calendar_month',
      action: () => {
        setActiveNav('calendar');
        setCommandPaletteOpen(false);
      },
    },
  ].filter((a) => !q || a.label.toLowerCase().includes(q));

  const matchedTasks = tasks
    .filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    )
    .slice(0, 6);

  const matchedProjects = projects.filter(
    (p) => !q || p.name.toLowerCase().includes(q)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div
        className="fixed inset-0 bg-on-surface/35 backdrop-blur-sm"
        onClick={() => setCommandPaletteOpen(false)}
      />
      <div className="relative z-10 w-full max-w-[640px] rounded-2xl bg-surface-container-lowest/95 backdrop-blur-xl border border-outline-variant/70 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.2)] overflow-hidden">
        <div className="flex items-center px-4 py-3 border-b border-surface-container-high gap-3">
          <span className="material-symbols-outlined text-primary text-[1.35rem]">search</span>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setCommandPaletteOpen(false);
            }}
            placeholder="Jump to task, project, or run a command..."
            className="w-full bg-transparent text-on-surface placeholder:text-outline font-body-lg text-body-lg focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-xs text-label-xs font-semibold"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {quickActions.length > 0 && (
            <div>
              <div className="px-2 mb-1.5 font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Quick Commands
              </div>
              <div className="space-y-1">
                {quickActions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    onClick={act.action}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-container-low text-on-surface font-label-md text-label-md transition-colors text-left"
                  >
                    <span className="material-symbols-outlined text-primary text-[1.15rem]">
                      {act.icon}
                    </span>
                    <span>{act.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedProjects.length > 0 && (
            <div>
              <div className="px-2 mb-1.5 font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Projects
              </div>
              <div className="grid grid-cols-2 gap-1">
                {matchedProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(`project:${p.id}` as NavSection);
                      setCommandPaletteOpen(false);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-surface-container-low text-on-surface font-label-md text-label-md transition-colors text-left"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="truncate">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedTasks.length > 0 && (
            <div>
              <div className="px-2 mb-1.5 font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Tasks
              </div>
              <div className="space-y-1">
                {matchedTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedTaskId(t.id);
                      setCommandPaletteOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-surface-container-low text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-xs text-label-xs font-semibold tabular-nums">
                        {t.code}
                      </span>
                      <span className="font-body-md text-body-md text-on-surface truncate">
                        {t.title}
                      </span>
                    </div>
                    <span className="font-label-xs text-label-xs text-outline capitalize whitespace-nowrap">
                      {t.status.replace('_', ' ')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {quickActions.length === 0 &&
            matchedProjects.length === 0 &&
            matchedTasks.length === 0 && (
              <div className="py-8 text-center text-on-surface-variant font-body-md text-body-md">
                No matching tasks, projects, or commands for “{query}”.
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

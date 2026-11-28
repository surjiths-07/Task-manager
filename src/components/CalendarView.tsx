import React, { useMemo, useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDateISO } from '../data/seedData';
import { PriorityBadge, StatusBadge } from './TaskBadges';

export const CalendarView: React.FC = () => {
  const { tasks, projects, setSelectedTaskId, openNewTaskModal } = useTaskFlow();

  const today = new Date();
  const todayISO = formatDateISO(today);

  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const monthLabel = cursor.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { dateISO: string | null; dayNum: number | null }[] = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ dateISO: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateISO = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(
        2,
        '0'
      )}`;
      cells.push({ dateISO, dayNum: d });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ dateISO: null, dayNum: null });
    }
    return cells;
  }, [year, month]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, typeof tasks>();
    for (const t of tasks) {
      const list = map.get(t.dueDate) ?? [];
      list.push(t);
      map.set(t.dueDate, list);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDate) ?? [];

  return (
    <div className="p-space-md lg:p-space-lg max-w-[1560px] mx-auto w-full space-y-space-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
            Sprint Calendar
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Click any date to inspect scheduled deliverables or create a deadline
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="p-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high shadow-sm text-on-surface"
            aria-label="Previous month"
          >
            <span className="material-symbols-outlined text-[1.2rem]">chevron_left</span>
          </button>
          <div className="px-4 py-2 rounded-lg bg-surface-container-lowest shadow-sm font-title-md text-title-md text-on-surface min-w-[170px] text-center">
            {monthLabel}
          </div>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="p-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high shadow-sm text-on-surface"
            aria-label="Next month"
          >
            <span className="material-symbols-outlined text-[1.2rem]">chevron_right</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
              setSelectedDate(todayISO);
            }}
            className="px-3 py-2 rounded-lg bg-primary-fixed text-primary font-label-md text-label-md font-semibold"
          >
            Today
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Monthly Grid */}
        <div className="lg:col-span-8 rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-surface-container-high bg-surface-container-low/60">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div
                key={d}
                className="py-2.5 text-center font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-surface-container-low">
            {calendarCells.map((cell, idx) => {
              if (!cell.dateISO || !cell.dayNum) {
                return <div key={idx} className="min-h-[104px] bg-surface-container-low/30" />;
              }
              const dayTasks = tasksByDate.get(cell.dateISO) ?? [];
              const isToday = cell.dateISO === todayISO;
              const isSelected = cell.dateISO === selectedDate;

              return (
                <button
                  key={cell.dateISO}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateISO!)}
                  className={`min-h-[104px] p-2 text-left flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-primary-fixed/40 ring-2 ring-inset ring-primary-container'
                      : 'hover:bg-surface-container-low/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm tabular-nums ${
                        isToday
                          ? 'bg-primary-container text-white font-bold'
                          : 'text-on-surface font-medium'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="text-[10px] font-semibold text-primary tabular-nums">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 w-full mt-1">
                    {dayTasks.slice(0, 2).map((t) => {
                      const proj = projects.find((p) => p.id === t.projectId);
                      return (
                        <div
                          key={t.id}
                          className="px-1.5 py-0.5 rounded text-[10px] font-medium truncate flex items-center gap-1 bg-surface-container-low text-on-surface"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: proj?.color ?? '#4f46e5' }}
                          />
                          <span className="truncate">{t.title}</span>
                        </div>
                      );
                    })}
                    {dayTasks.length > 2 && (
                      <div className="text-[10px] text-outline font-semibold px-1">
                        +{dayTasks.length - 2} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Agenda */}
        <div className="lg:col-span-4 p-space-lg rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-semibold">
                Selected Day
              </span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                {new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openNewTaskModal({ date: selectedDate })}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold"
            >
              <span className="material-symbols-outlined text-[1rem]">add</span>
              Schedule
            </button>
          </div>

          <div className="space-y-2.5">
            {selectedDayTasks.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelectedTaskId(t.id)}
                className="cursor-pointer p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-xs text-label-xs text-outline font-semibold tabular-nums">
                    {t.code}
                  </span>
                  <PriorityBadge priority={t.priority} />
                </div>
                <p className="font-title-md text-title-md text-on-surface">{t.title}</p>
                <div className="flex items-center justify-between">
                  <StatusBadge status={t.status} />
                  <span className="font-label-xs text-label-xs text-on-surface-variant">
                    {t.dueTime ?? 'All day'}
                  </span>
                </div>
              </div>
            ))}

            {selectedDayTasks.length === 0 && (
              <div className="py-8 text-center text-on-surface-variant font-body-sm text-body-sm">
                No tasks scheduled for this day.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

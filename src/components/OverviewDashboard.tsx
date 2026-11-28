import React, { useMemo, useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDateISO } from '../data/seedData';
import { TaskPriority } from '../types/taskflow';
import { AssigneeAvatar, formatFriendlyDue, PriorityBadge, StatusBadge } from './TaskBadges';

type DashboardTab = 'my-view' | 'all-squads' | 'milestones';

export const OverviewDashboard: React.FC = () => {
  const {
    auth,
    tasks,
    projects,
    assignees,
    activities,
    settings,
    dashboardStats,
    searchQuery,
    toggleTaskComplete,
    setSelectedTaskId,
    setActiveNav,
    refreshAll,
    showToast,
  } = useTaskFlow();

  const [tab, setTab] = useState<DashboardTab>('all-squads');
  const [sortAsc, setSortAsc] = useState(true);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const [showBurndownModal, setShowBurndownModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);

  const todayISO = formatDateISO(new Date());

  const scopedTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (tab === 'my-view' && t.assigneeId !== auth.userId && t.assigneeId !== 'me') {
        return false;
      }
      if (tab === 'milestones' && !t.isMilestone) return false;
      if (q) {
        const projName = projects.find((p) => p.id === t.projectId)?.name ?? '';
        const hit =
          t.title.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q) ||
          projName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [tasks, projects, tab, searchQuery, auth.userId]);

  const useServerGlobalStats =
    tab === 'all-squads' && !searchQuery.trim() && dashboardStats !== null;

  const totalCount = useServerGlobalStats ? dashboardStats.totalTasks : scopedTasks.length;
  const completedCount = useServerGlobalStats
    ? dashboardStats.completedTasks
    : scopedTasks.filter((t) => t.status === 'completed').length;
  const pendingCount = useServerGlobalStats
    ? dashboardStats.pendingTasks
    : scopedTasks.filter((t) => t.status !== 'completed').length;
  const inReviewCount = useServerGlobalStats
    ? dashboardStats.inReviewTasks
    : scopedTasks.filter((t) => t.status === 'in_review').length;
  const overdueCount = useServerGlobalStats
    ? dashboardStats.overdueTasks
    : scopedTasks.filter((t) => t.status !== 'completed' && t.dueDate < todayISO).length;
  const completionRate = useServerGlobalStats
    ? dashboardStats.completionPercentage.toFixed(1)
    : totalCount
      ? ((completedCount / totalCount) * 100).toFixed(1)
      : '0.0';

  const openTasks = scopedTasks.filter((t) => t.status !== 'completed');
  const medCount = useServerGlobalStats
    ? dashboardStats.priorityDistribution.medium
    : openTasks.filter((t) => t.priority === 'medium').length;
  const lowCount = useServerGlobalStats
    ? dashboardStats.priorityDistribution.low
    : openTasks.filter((t) => t.priority === 'low').length;
  const highCount = useServerGlobalStats
    ? dashboardStats.priorityDistribution.high
    : openTasks.filter((t) => t.priority === 'high').length;
  const openTotalCount = medCount + lowCount + highCount;
  const openDivisor = openTotalCount || 1;

  const medPct = openTotalCount ? Math.round((medCount / openDivisor) * 100) : 0;
  const lowPct = openTotalCount ? Math.round((lowCount / openDivisor) * 100) : 0;
  const highPct = openTotalCount ? Math.max(0, 100 - medPct - lowPct) : 0;

  const circum = 2 * Math.PI * 48;
  const medLen = openTotalCount ? (medCount / openDivisor) * circum : 0;
  const lowLen = openTotalCount ? (lowCount / openDivisor) * circum : 0;
  const highLen = openTotalCount ? (highCount / openDivisor) * circum : 0;

  const completedPoints = useServerGlobalStats
    ? dashboardStats.sprintProgress.completedPoints
    : tasks
        .filter((t) => t.status === 'completed')
        .reduce((acc, t) => acc + t.storyPoints, 0);
  const targetPoints = useServerGlobalStats
    ? dashboardStats.sprintProgress.targetPoints
    : settings.sprintTargetPoints;
  const sprintPct = useServerGlobalStats
    ? dashboardStats.sprintProgress.percentage
    : Math.min(100, Math.round((completedPoints / Math.max(1, targetPoints)) * 100));

  const upcomingList = useMemo(() => {
    const filtered = openTasks.filter(
      (t) => priorityFilter === 'all' || t.priority === priorityFilter
    );
    const sorted = [...filtered].sort((a, b) =>
      sortAsc ? a.dueDate.localeCompare(b.dueDate) : b.dueDate.localeCompare(a.dueDate)
    );
    return showAllUpcoming ? sorted : sorted.slice(0, 4);
  }, [openTasks, priorityFilter, sortAsc, showAllUpcoming]);

  const weeklyBars = useMemo(() => {
    const series = dashboardStats?.weeklyProductivity ?? [];
    const maxVal = Math.max(1, ...series.map((d) => Math.max(d.target, d.completed)));
    return series.map((d) => ({
      day: d.label,
      target: d.target,
      closed: d.completed,
      targetH: d.target > 0 ? Math.max(14, Math.round((d.target / maxVal) * 95)) : 8,
      closedH: d.completed > 0 ? Math.max(14, Math.round((d.completed / maxVal) * 95)) : 0,
      isToday: d.isToday,
      peak: d.completed > 0 && d.completed === maxVal,
      note: `${d.label}: ${d.completed} completed • ${d.target} scheduled`,
    }));
  }, [dashboardStats]);

  const todayDisplay = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const handleExportSummary = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      workspace: settings.workspaceName,
      sprint: settings.sprintName,
      metrics: { totalCount, completedCount, pendingCount, overdueCount, completionRate },
      tasks: scopedTasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-${settings.sprintName.toLowerCase().replace(/\s+/g, '-')}-summary.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Sprint summary JSON');
  };

  return (
    <div className="p-space-md lg:p-space-lg max-w-[1560px] mx-auto w-full space-y-space-lg">
      {/* Top Executive Header & Quick Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
        <div className="space-y-1">
          <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
            <span className="material-symbols-outlined text-[1.1rem] text-primary">
              calendar_today
            </span>
            <span>
              {todayDisplay} • {settings.sprintName} (Day {settings.sprintDay} of{' '}
              {settings.sprintTotalDays})
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
            Executive Dashboard
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Real-time sprint progression, blockers, and throughput from your PostgreSQL workspace.
          </p>
        </div>

        <div className="flex items-center gap-space-sm flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-surface-container-low shadow-sm">
            {(
              [
                { id: 'my-view', label: 'My View' },
                { id: 'all-squads', label: 'All Squads' },
                { id: 'milestones', label: 'Milestones' },
              ] as { id: DashboardTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 rounded-lg font-label-md text-label-md transition-all ${
                  tab === item.id
                    ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportSummary}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container-high transition-all shadow-sm font-label-md text-label-md"
          >
            <span className="material-symbols-outlined text-[1.15rem]">ios_share</span>
            <span>Export Summary</span>
          </button>
        </div>
      </div>

      {/* 4 Key Metric / KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        <div
          onClick={() => setActiveNav('my-tasks')}
          className="cursor-pointer relative overflow-hidden p-space-md rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-md transition-all duration-200 group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
              Total Tasks
            </span>
            <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[1.25rem]">assignment</span>
            </div>
          </div>
          <div className="mt-space-sm flex items-baseline gap-space-sm">
            <span className="font-display text-display tracking-tight text-on-surface tabular-nums">
              {totalCount}
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-primary-fixed text-primary font-label-xs text-label-xs font-semibold">
              {projects.length} projects
            </span>
          </div>
          <div className="mt-space-sm flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
            <span>Active in {settings.sprintName}</span>
            <span className="font-medium text-on-surface">{openTotalCount} open</span>
          </div>
        </div>

        <div
          onClick={() => setActiveNav('completed')}
          className="cursor-pointer relative overflow-hidden p-space-md rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-md transition-all duration-200 group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-tertiary-fixed-dim/15 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
              Completed
            </span>
            <div className="w-9 h-9 rounded-lg bg-tertiary-container/10 text-tertiary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[1.25rem]">check_circle</span>
            </div>
          </div>
          <div className="mt-space-sm flex items-baseline gap-space-sm">
            <span className="font-display text-display tracking-tight text-on-surface tabular-nums">
              {completedCount}
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-tertiary-fixed-dim/20 text-tertiary font-label-xs text-label-xs font-semibold tabular-nums">
              {completionRate}% rate
            </span>
          </div>
          <div className="mt-space-sm flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
            <span>Story points delivered</span>
            <span className="font-medium text-tertiary">+{completedPoints} pts</span>
          </div>
        </div>

        <div
          onClick={() => setActiveNav('my-tasks')}
          className="cursor-pointer relative overflow-hidden p-space-md rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-md transition-all duration-200 group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-secondary/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
              Pending / In Review
            </span>
            <div className="w-9 h-9 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[1.25rem]">hourglass_top</span>
            </div>
          </div>
          <div className="mt-space-sm flex items-baseline gap-space-sm">
            <span className="font-display text-display tracking-tight text-on-surface tabular-nums">
              {pendingCount}
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-xs text-label-xs font-semibold tabular-nums">
              {inReviewCount} in active review
            </span>
          </div>
          <div className="mt-space-sm flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
            <span>In progress</span>
            <span className="font-medium text-on-surface">
              {dashboardStats?.inProgressTasks ??
                scopedTasks.filter((t) => t.status === 'in_progress').length}{' '}
              active
            </span>
          </div>
        </div>

        <div
          onClick={() => setPriorityFilter((p) => (p === 'high' ? 'all' : 'high'))}
          className="cursor-pointer relative overflow-hidden p-space-md rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-md transition-all duration-200 group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-error/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
              Overdue Blockers
            </span>
            <div className="w-9 h-9 rounded-lg bg-error-container text-error flex items-center justify-center">
              <span className="material-symbols-outlined text-[1.25rem]">warning</span>
            </div>
          </div>
          <div className="mt-space-sm flex items-baseline gap-space-sm">
            <span className="font-display text-display tracking-tight text-error tabular-nums">
              {overdueCount}
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-xs text-label-xs font-semibold">
              {overdueCount > 0 ? 'Action needed' : 'All clear'}
            </span>
          </div>
          <div className="mt-space-sm flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
            <span>High priority open</span>
            <span className="font-medium text-error">{highCount} tasks</span>
          </div>
        </div>
      </div>

      {/* Main Grid Layout (8 cols vs 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-space-lg">
          {/* Weekly Productivity & Completion Chart */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-md">
              <div>
                <div className="flex items-center gap-space-xs">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    Weekly Productivity &amp; Completion
                  </h2>
                  <span
                    className="material-symbols-outlined text-outline text-[1.1rem] cursor-pointer hover:text-on-surface"
                    title="Computed from live task due dates and completion timestamps"
                  >
                    info
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Closed throughput vs scheduled due tasks over the past 7 days
                </p>
              </div>
              <div className="flex items-center gap-space-md">
                <div className="flex items-center gap-2 font-label-xs text-label-xs text-on-surface-variant">
                  <span className="inline-block w-3 h-3 rounded bg-primary-container" />
                  <span>Completed</span>
                </div>
                <div className="flex items-center gap-2 font-label-xs text-label-xs text-on-surface-variant">
                  <span className="inline-block w-3 h-3 rounded bg-surface-container-highest" />
                  <span>Scheduled</span>
                </div>
              </div>
            </div>

            <div className="w-full pt-4 pb-2">
              <div className="relative w-full h-64 flex flex-col justify-between">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="border-b border-surface-container-highest w-full h-0"
                    />
                  ))}
                </div>
                <div className="relative z-10 grid grid-cols-7 h-full items-end gap-2 sm:gap-4 px-2 sm:px-6">
                  {weeklyBars.map((b) => (
                    <div
                      key={b.day}
                      className="group flex flex-col items-center h-full justify-end relative cursor-pointer"
                    >
                      <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-inverse-surface text-inverse-on-surface text-label-xs font-label-xs py-1 px-2.5 rounded-lg shadow-lg pointer-events-none z-30 whitespace-nowrap">
                        {b.note}
                      </div>
                      <div className="w-full max-w-[40px] flex items-end justify-center gap-1 h-[92%]">
                        <div
                          className="w-1/2 bg-surface-container-high group-hover:bg-surface-variant rounded-t transition-all"
                          style={{ height: `${b.targetH}%` }}
                        />
                        <div
                          className={`w-1/2 rounded-t group-hover:brightness-110 transition-all ${
                            b.peak
                              ? 'bg-gradient-to-t from-primary-container to-secondary shadow-sm'
                              : 'bg-primary-container'
                          }`}
                          style={{ height: `${b.closedH}%` }}
                        />
                      </div>
                      <span
                        className={`mt-2 font-label-xs text-label-xs ${
                          b.isToday
                            ? 'font-semibold text-primary underline underline-offset-4'
                            : 'text-on-surface-variant group-hover:text-primary group-hover:font-semibold'
                        }`}
                      >
                        {b.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 flex items-center justify-between flex-wrap gap-2 text-on-surface-variant font-body-sm text-body-sm bg-surface-container-low px-space-md py-2.5 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim" />
                <span>
                  Sprint completion rate is currently{' '}
                  <strong className="text-on-surface font-semibold">{completionRate}%</strong>{' '}
                  across {totalCount} tracked task(s).
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowBurndownModal((v) => !v)}
                className="font-label-sm text-label-sm text-primary font-semibold hover:underline inline-flex items-center gap-1"
              >
                {showBurndownModal ? 'Hide Burndown' : 'View Burndown'}{' '}
                <span className="material-symbols-outlined text-[1rem]">arrow_forward</span>
              </button>
            </div>

            {showBurndownModal && (
              <div className="mt-3 p-4 rounded-xl bg-surface-container-low border border-outline-variant/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label-md text-label-md font-semibold text-on-surface">
                    {settings.sprintName} Burndown Trajectory
                  </span>
                  <span className="font-label-xs text-label-xs text-tertiary font-semibold">
                    {Math.max(0, targetPoints - completedPoints)} pts remaining
                  </span>
                </div>
                <svg viewBox="0 0 400 90" className="w-full h-24">
                  <line
                    x1="10"
                    y1="15"
                    x2="390"
                    y2="78"
                    stroke="#c7c4d8"
                    strokeDasharray="5 5"
                    strokeWidth="2"
                  />
                  <path
                    d={`M10 15 L310 ${Math.max(15, 78 - Math.round((sprintPct / 100) * 60))}`}
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="310"
                    cy={Math.max(15, 78 - Math.round((sprintPct / 100) * 60))}
                    r="4.5"
                    fill="#10B981"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Upcoming Deadlines & Priority Tasks */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between pb-space-md gap-2 flex-wrap">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Upcoming Deadlines &amp; Priority Tasks
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {openTasks.length} active items scheduled before weekly sprint cutoff
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
                  className="h-8 px-2.5 rounded-lg bg-surface-container-low text-on-surface-variant font-label-xs text-label-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-container"
                  aria-label="Filter by priority"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High Priority</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <button
                  type="button"
                  onClick={() => setSortAsc((s) => !s)}
                  className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all"
                  title={sortAsc ? 'Sorted earliest first' : 'Sorted latest first'}
                >
                  <span className="material-symbols-outlined text-[1.2rem]">swap_vert</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {upcomingList.map((task) => {
                const proj = projects.find((p) => p.id === task.projectId);
                const assignee =
                  assignees.find((a) => a.id === task.assigneeId) ??
                  (task.assigneeName
                    ? {
                        id: task.assigneeId,
                        name: task.assigneeName,
                        shortName: task.assigneeName.split(' ')[0],
                        initials: task.assigneeInitials || 'TF',
                        role: 'Member',
                        avatarColor: task.assigneeColor || '#4f46e5',
                      }
                    : undefined);
                const due = formatFriendlyDue(task.dueDate, task.dueTime ?? undefined);

                return (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTaskId(task.id)}
                    className="cursor-pointer group flex flex-col md:flex-row md:items-center justify-between p-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleTaskComplete(task.id);
                        }}
                        className="w-5 h-5 rounded-md bg-surface-container-lowest border border-outline-variant/60 flex items-center justify-center text-transparent hover:border-primary hover:text-primary transition-colors flex-shrink-0"
                        title="Mark complete"
                      >
                        <span className="material-symbols-outlined text-[1.1rem]">check</span>
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-title-md text-title-md text-on-surface group-hover:text-primary transition-colors truncate">
                            {task.title}
                          </span>
                          <PriorityBadge priority={task.priority} />
                        </div>
                        <div className="flex items-center gap-space-sm mt-1 text-on-surface-variant font-body-sm text-body-sm flex-wrap">
                          <span className="flex items-center gap-1">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: proj?.color ?? '#4f46e5' }}
                            />
                            <span>{proj?.name ?? 'General'}</span>
                          </span>
                          <span>•</span>
                          <span
                            className={`flex items-center gap-1 ${
                              due.isOverdue || due.isToday ? 'text-error font-medium' : ''
                            }`}
                          >
                            <span className="material-symbols-outlined text-[1rem]">
                              {due.isOverdue || due.isToday ? 'schedule' : 'event'}
                            </span>
                            {due.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-space-md justify-between md:justify-end">
                      <div className="flex items-center gap-2">
                        <AssigneeAvatar assignee={assignee} size="sm" />
                        <span className="font-label-sm text-label-sm text-on-surface">
                          {assignee?.shortName ?? 'Unassigned'}
                        </span>
                      </div>
                      <StatusBadge status={task.status} />
                      <span className="p-1 text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="material-symbols-outlined text-[1.15rem]">
                          more_horiz
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })}

              {upcomingList.length === 0 && (
                <div className="py-8 text-center text-on-surface-variant font-body-md text-body-md">
                  No open tasks yet. Click <strong>New Task</strong> above to create your first task.
                </div>
              )}
            </div>

            {openTasks.length > 4 && (
              <div className="mt-space-md text-center">
                <button
                  type="button"
                  onClick={() => setShowAllUpcoming((v) => !v)}
                  className="w-full py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold transition-all"
                >
                  {showAllUpcoming
                    ? 'Show Top 4 Priority Tasks'
                    : `Load ${openTasks.length - 4} More Upcoming Tasks`}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 space-y-space-lg">
          {/* Priority Distribution Donut Card */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between pb-space-sm">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                Priority Distribution
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav('my-tasks')}
                className="text-on-surface-variant hover:text-on-surface"
                title="Inspect all tasks"
              >
                <span className="material-symbols-outlined text-[1.2rem]">pie_chart</span>
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Current balance of open backlog items
            </p>

            <div className="flex items-center justify-center relative my-2">
              <svg className="w-44 h-44 transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  className="text-surface-container-low"
                  cx="60"
                  cy="60"
                  fill="none"
                  r="48"
                  stroke="currentColor"
                  strokeWidth="14"
                />
                <circle
                  className="text-secondary transition-all duration-500"
                  cx="60"
                  cy="60"
                  fill="none"
                  r="48"
                  stroke="currentColor"
                  strokeDasharray={`${medLen} ${circum}`}
                  strokeDashoffset="0"
                  strokeWidth="14"
                />
                <circle
                  className="text-primary transition-all duration-500"
                  cx="60"
                  cy="60"
                  fill="none"
                  r="48"
                  stroke="currentColor"
                  strokeDasharray={`${lowLen} ${circum}`}
                  strokeDashoffset={`${-medLen}`}
                  strokeWidth="14"
                />
                <circle
                  className="text-error transition-all duration-500"
                  cx="60"
                  cy="60"
                  fill="none"
                  r="48"
                  stroke="currentColor"
                  strokeDasharray={`${highLen} ${circum}`}
                  strokeDashoffset={`${-(medLen + lowLen)}`}
                  strokeWidth="14"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="font-headline-lg text-headline-lg text-on-surface font-bold leading-none tabular-nums">
                  {openTotalCount}
                </span>
                <span className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mt-1">
                  Total Open
                </span>
              </div>
            </div>

            <div className="mt-space-md space-y-2.5">
              <div className="flex items-center justify-between font-label-md text-label-md">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-secondary" />
                  <span className="text-on-surface">Medium Priority</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-semibold text-on-surface">{medCount} tasks</span>
                  <span className="text-on-surface-variant text-label-xs font-label-xs">
                    ({medPct}%)
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between font-label-md text-label-md">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-on-surface">Low Priority</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-semibold text-on-surface">{lowCount} tasks</span>
                  <span className="text-on-surface-variant text-label-xs font-label-xs">
                    ({lowPct}%)
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between font-label-md text-label-md">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-error" />
                  <span className="text-on-surface">High Priority</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-semibold text-on-surface">{highCount} tasks</span>
                  <span className="text-on-surface-variant text-label-xs font-label-xs">
                    ({highPct}%)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sprint Goal Mini Progress Widget */}
          <div className="p-space-lg rounded-xl bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-surface-container-highest/40 shadow-[0_1px_3px_rgba(15,23,42,0.04)] relative overflow-hidden">
            <div className="flex items-center justify-between pb-space-xs">
              <span className="font-label-xs text-label-xs uppercase tracking-wider text-primary font-bold">
                {settings.sprintName} Target
              </span>
              <span className="material-symbols-outlined text-primary text-[1.2rem]">flag</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              {settings.sprintGoalTitle}
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 tabular-nums">
              {completedPoints} of {targetPoints} story points completed
            </p>
            <div className="mt-space-md space-y-2">
              <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-container via-secondary to-tertiary-fixed-dim shadow-[0_0_12px_rgba(79,70,229,0.4)] transition-all duration-700"
                  style={{ width: `${sprintPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-label-xs text-label-xs text-on-surface-variant">
                <span className="tabular-nums">{sprintPct}% complete</span>
                <span className="text-tertiary font-semibold">
                  {Math.max(1, settings.sprintTotalDays - settings.sprintDay)} days left
                </span>
              </div>
            </div>
          </div>

          {/* Recent Team Activity Timeline Card */}
          <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between pb-space-md">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Recent Activity
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Recorded workspace audit stream
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refreshAll()}
                className="text-on-surface-variant hover:text-on-surface"
                title="Refresh Feed"
              >
                <span className="material-symbols-outlined text-[1.2rem]">sync</span>
              </button>
            </div>

            {activities.length > 0 ? (
              <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-highest">
                {(showAuditModal ? activities : activities.slice(0, 4)).map((act) => {
                  const dotClass =
                    act.dotColor === 'tertiary'
                      ? 'bg-tertiary'
                      : act.dotColor === 'secondary'
                        ? 'bg-secondary'
                        : act.dotColor === 'primary'
                          ? 'bg-primary'
                          : 'bg-outline-variant';
                  return (
                    <div key={act.id} className="relative group">
                      <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-surface-container-lowest flex items-center justify-center">
                        <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-body-sm text-body-sm text-on-surface leading-snug">
                          <strong className="font-semibold text-on-surface">{act.actorName}</strong>{' '}
                          {act.action}{' '}
                          <span className="font-medium text-primary">“{act.targetTitle}”</span>.
                        </p>
                        <span className="font-label-xs text-label-xs text-on-surface-variant mt-0.5 block">
                          {act.meta}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="font-body-sm text-body-sm text-on-surface-variant py-4 text-center">
                No activity recorded yet. Create or update a task to see live history.
              </p>
            )}

            {activities.length > 4 && (
              <div className="mt-space-md pt-space-xs">
                <button
                  type="button"
                  onClick={() => setShowAuditModal((v) => !v)}
                  className="w-full text-center font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors py-1"
                >
                  {showAuditModal ? 'Collapse Audit Log ↑' : 'View Audit Log →'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

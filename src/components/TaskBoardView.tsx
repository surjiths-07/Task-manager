import React, { useMemo, useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDateISO } from '../data/seedData';
import { NavSection, Task, TaskPriority, TaskStatus } from '../types/taskflow';
import { AssigneeAvatar, formatFriendlyDue, PriorityBadge, StatusBadge } from './TaskBadges';

interface TaskBoardViewProps {
  section: NavSection;
}

const COLUMNS: { id: TaskStatus; title: string; dotColor: string }[] = [
  { id: 'todo', title: 'To Do', dotColor: 'bg-outline' },
  { id: 'in_progress', title: 'In Progress', dotColor: 'bg-primary-container' },
  { id: 'in_review', title: 'In Review', dotColor: 'bg-secondary' },
  { id: 'completed', title: 'Completed', dotColor: 'bg-tertiary-fixed-dim' },
];

export const TaskBoardView: React.FC<TaskBoardViewProps> = ({ section }) => {
  const {
    tasks,
    projects,
    assignees,
    viewMode,
    setViewMode,
    searchQuery,
    toggleTaskComplete,
    updateTask,
    deleteTask,
    setSelectedTaskId,
    openNewTaskModal,
  } = useTaskFlow();

  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  const todayISO = formatDateISO(new Date());
  const projectId = section.startsWith('project:') ? section.slice('project:'.length) : null;
  const activeProject = projectId ? projects.find((p) => p.id === projectId) : null;

  const headerMeta = useMemo(() => {
    if (activeProject) {
      return {
        title: activeProject.name,
        subtitle: activeProject.description,
        icon: 'folder',
        color: activeProject.color,
      };
    }
    switch (section) {
      case 'today':
        return {
          title: 'Today Focus',
          subtitle: 'High-leverage tasks scheduled for today across your workspace',
          icon: 'wb_sunny',
        };
      case 'upcoming':
        return {
          title: 'Upcoming Schedule',
          subtitle: 'Tasks queued beyond today across Sprint 15 and upcoming milestones',
          icon: 'date_range',
        };
      case 'completed':
        return {
          title: 'Completed Archive',
          subtitle: 'Finished tasks, shipped milestones, and story points delivered',
          icon: 'task_alt',
        };
      default:
        return {
          title: 'My Tasks',
          subtitle: 'Manage your active tasks in List or drag-and-drop Kanban Board view',
          icon: 'check_circle',
        };
    }
  }, [section, activeProject]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (section === 'today') {
        if (t.dueDate !== todayISO) return false;
      } else if (section === 'upcoming') {
        if (t.status === 'completed' || t.dueDate <= todayISO) return false;
      } else if (section === 'completed') {
        if (t.status !== 'completed') return false;
      } else if (projectId) {
        if (t.projectId !== projectId) return false;
      } else if (section === 'my-tasks') {
        // Show all tasks when in Kanban or filtered, or focus Alex's + active workspace tasks
      }

      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;

      if (q) {
        const projName = projects.find((p) => p.id === t.projectId)?.name ?? '';
        const match =
          t.title.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q) ||
          projName.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [tasks, projects, section, projectId, todayISO, priorityFilter, statusFilter, searchQuery]);

  const handleDropOnColumn = (targetStatus: TaskStatus) => {
    if (draggedTaskId) {
      updateTask(draggedTaskId, { status: targetStatus });
    }
    setDraggedTaskId(null);
    setDragOverCol(null);
  };

  const renderKanban = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md items-start">
      {COLUMNS.map((col) => {
        const colTasks = filteredTasks.filter((t) => t.status === col.id);
        const isOver = dragOverCol === col.id;
        return (
          <div
            key={col.id}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(col.id);
            }}
            onDragLeave={() => setDragOverCol((curr) => (curr === col.id ? null : curr))}
            onDrop={() => handleDropOnColumn(col.id)}
            className={`rounded-xl p-3.5 transition-all min-h-[420px] flex flex-col gap-3 ${
              isOver
                ? 'bg-primary-fixed/40 ring-2 ring-primary-container'
                : 'bg-surface-container-low/80 border border-outline-variant/40'
            }`}
          >
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                <span className="font-title-md text-title-md text-on-surface">{col.title}</span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-xs text-label-xs font-semibold tabular-nums">
                  {colTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  openNewTaskModal({
                    status: col.id,
                    projectId: projectId ?? undefined,
                    date: section === 'today' ? todayISO : undefined,
                  })
                }
                className="p-1 rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors"
                title={`Add task to ${col.title}`}
              >
                <span className="material-symbols-outlined text-[1.1rem]">add</span>
              </button>
            </div>

            <div className="space-y-2.5 flex-1">
              {colTasks.map((task: Task) => {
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
                const due = formatFriendlyDue(task.dueDate, task.dueTime);
                const doneSubs = task.subtasks.filter((s) => s.completed).length;

                return (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => setDraggedTaskId(task.id)}
                    onDragEnd={() => {
                      setDraggedTaskId(null);
                      setDragOverCol(null);
                    }}
                    onClick={() => setSelectedTaskId(task.id)}
                    className="cursor-pointer p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/50 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:-translate-y-0.5 hover:shadow-[0_10px_25px_-5px_rgba(15,23,42,0.08)] transition-all space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label-xs text-label-xs text-on-surface-variant font-semibold tabular-nums">
                        {task.code}
                      </span>
                      <PriorityBadge priority={task.priority} />
                    </div>

                    <h3
                      className={`font-title-md text-title-md leading-snug ${
                        task.status === 'completed'
                          ? 'line-through text-on-surface-variant'
                          : 'text-on-surface'
                      }`}
                    >
                      {task.title}
                    </h3>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-surface-container-low text-on-surface-variant font-label-xs text-label-xs">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: proj?.color ?? '#4f46e5' }}
                        />
                        {proj?.name}
                      </span>
                      <span
                        className={`font-label-xs text-label-xs ${
                          due.isOverdue && task.status !== 'completed'
                            ? 'text-error font-semibold'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {due.label}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-surface-container-low flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AssigneeAvatar assignee={assignee} size="sm" />
                        <span className="font-label-xs text-label-xs text-on-surface-variant">
                          {assignee?.shortName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-on-surface-variant font-label-xs text-label-xs tabular-nums">
                        {task.subtasks.length > 0 && (
                          <span className="inline-flex items-center gap-0.5">
                            <span className="material-symbols-outlined text-[0.95rem]">
                              checklist
                            </span>
                            {doneSubs}/{task.subtasks.length}
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 rounded bg-surface-container-low font-semibold">
                          {task.storyPoints}p
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {colTasks.length === 0 && (
                <div className="h-28 rounded-xl border border-dashed border-outline-variant/60 flex items-center justify-center text-outline font-body-sm text-body-sm">
                  Drop tasks here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderList = () => (
    <div className="rounded-xl bg-surface-container-lowest shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
      <div className="hidden md:grid grid-cols-12 gap-3 px-4 py-2.5 bg-surface-container-low/70 border-b border-surface-container-high font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
        <div className="col-span-5">Task</div>
        <div className="col-span-2">Project</div>
        <div className="col-span-2">Due Date</div>
        <div className="col-span-1">Priority</div>
        <div className="col-span-2 text-right">Status &amp; Owner</div>
      </div>

      <div className="divide-y divide-surface-container-low">
        {filteredTasks.map((task) => {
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
          const due = formatFriendlyDue(task.dueDate, task.dueTime);

          return (
            <div
              key={task.id}
              onClick={() => setSelectedTaskId(task.id)}
              className="cursor-pointer group grid grid-cols-1 md:grid-cols-12 gap-3 px-4 py-3 items-center hover:bg-surface-container-low/60 transition-colors"
            >
              <div className="md:col-span-5 flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleTaskComplete(task.id);
                  }}
                  className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all ${
                    task.status === 'completed'
                      ? 'bg-tertiary-container text-white'
                      : 'border border-outline-variant bg-surface-container-lowest text-transparent hover:border-primary hover:text-primary'
                  }`}
                  title="Toggle complete"
                >
                  <span className="material-symbols-outlined text-[1rem]">check</span>
                </button>
                <span className="font-label-xs text-label-xs text-outline font-semibold tabular-nums flex-shrink-0">
                  {task.code}
                </span>
                <span
                  className={`font-title-md text-title-md truncate ${
                    task.status === 'completed'
                      ? 'line-through text-on-surface-variant'
                      : 'text-on-surface group-hover:text-primary'
                  }`}
                >
                  {task.title}
                </span>
              </div>

              <div className="md:col-span-2 flex items-center gap-2 text-body-sm font-body-sm text-on-surface-variant">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: proj?.color ?? '#4f46e5' }}
                />
                <span className="truncate">{proj?.name}</span>
              </div>

              <div
                className={`md:col-span-2 flex items-center gap-1 text-body-sm font-body-sm ${
                  due.isOverdue && task.status !== 'completed'
                    ? 'text-error font-medium'
                    : 'text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[1rem]">schedule</span>
                <span>{due.label}</span>
              </div>

              <div className="md:col-span-1">
                <PriorityBadge priority={task.priority} />
              </div>

              <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
                <StatusBadge status={task.status} />
                <AssigneeAvatar assignee={assignee} size="sm" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteTask(task.id);
                  }}
                  className="p-1 rounded-md text-outline hover:bg-error-container hover:text-error opacity-0 group-hover:opacity-100 transition-all"
                  title="Delete task"
                >
                  <span className="material-symbols-outlined text-[1.05rem]">delete</span>
                </button>
              </div>
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div className="py-12 px-4 text-center space-y-3">
            <span className="material-symbols-outlined text-[2.5rem] text-outline-variant">
              task_alt
            </span>
            <p className="font-title-md text-title-md text-on-surface">
              No tasks found in this view
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Try adjusting your filters or create a new task to get started.
            </p>
            <button
              type="button"
              onClick={() =>
                openNewTaskModal({
                  projectId: projectId ?? undefined,
                  date: section === 'today' ? todayISO : undefined,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm"
            >
              <span className="material-symbols-outlined text-[1.1rem]">add</span>
              New Task
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="p-space-md lg:p-space-lg max-w-[1560px] mx-auto w-full space-y-space-lg">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center bg-surface-container-lowest shadow-sm flex-shrink-0"
            style={headerMeta.color ? { color: headerMeta.color } : undefined}
          >
            <span
              className={`material-symbols-outlined text-[1.45rem] ${
                headerMeta.color ? '' : 'text-primary'
              }`}
            >
              {headerMeta.icon}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                {headerMeta.title}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-xs text-label-xs font-semibold tabular-nums">
                {filteredTasks.length}
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {headerMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Filters & View Mode Switcher */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
            className="h-9 px-3 rounded-lg bg-surface-container-lowest text-on-surface font-label-sm text-label-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {section !== 'completed' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'all')}
              className="h-9 px-3 rounded-lg bg-surface-container-lowest text-on-surface font-label-sm text-label-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="completed">Completed</option>
            </select>
          )}

          {section !== 'completed' && (
            <div className="inline-flex p-1 rounded-xl bg-surface-container-low shadow-sm">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg font-label-sm text-label-sm transition-all ${
                  viewMode === 'list'
                    ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[1rem]">view_list</span>
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg font-label-sm text-label-sm transition-all ${
                  viewMode === 'kanban'
                    ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[1rem]">view_kanban</span>
                Board
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              openNewTaskModal({
                projectId: projectId ?? undefined,
                date: section === 'today' ? todayISO : undefined,
              })
            }
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary font-label-md text-label-md font-medium shadow-sm"
          >
            <span className="material-symbols-outlined text-[1.15rem]">add</span>
            Add Task
          </button>
        </div>
      </div>

      {viewMode === 'kanban' && section !== 'completed' ? renderKanban() : renderList()}
    </div>
  );
};

import React, { useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { TaskPriority, TaskStatus } from '../types/taskflow';
import { AssigneeAvatar, formatFriendlyDue, PriorityBadge, StatusBadge } from './TaskBadges';

export const TaskDetailDrawer: React.FC = () => {
  const {
    tasks,
    projects,
    assignees,
    selectedTaskId,
    setSelectedTaskId,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    toggleSubtask,
    addSubtask,
  } = useTaskFlow();

  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const task = tasks.find((t) => t.id === selectedTaskId);
  if (!task) return null;

  const project = projects.find((p) => p.id === task.projectId);
  const assignee = assignees.find((a) => a.id === task.assigneeId);
  const dueInfo = formatFriendlyDue(task.dueDate, task.dueTime);
  const completedSubs = task.subtasks.filter((s) => s.completed).length;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    addSubtask(task.id, newSubtaskTitle);
    setNewSubtaskTitle('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-on-surface/25 backdrop-blur-xs"
        onClick={() => setSelectedTaskId(null)}
      />
      <aside className="relative z-10 w-full max-w-lg h-full bg-surface-container-lowest shadow-[0_25px_50px_-12px_rgba(15,23,42,0.2)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-container-high bg-surface/60 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-md bg-surface-container-high text-on-surface-variant font-label-xs text-label-xs font-bold tabular-nums">
              {task.code}
            </span>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => deleteTask(task.id)}
              className="p-1.5 rounded-lg text-on-surface-variant hover:bg-error-container hover:text-error transition-colors"
              title="Delete task"
            >
              <span className="material-symbols-outlined text-[1.2rem]">delete</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
              className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors"
              aria-label="Close drawer"
            >
              <span className="material-symbols-outlined text-[1.2rem]">close</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => toggleTaskComplete(task.id)}
              className={`mt-1 w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-all ${
                task.status === 'completed'
                  ? 'bg-tertiary-container text-white'
                  : 'border-2 border-outline-variant bg-surface-container-lowest text-transparent hover:border-primary-container'
              }`}
              title="Toggle completion"
            >
              <span className="material-symbols-outlined text-[1rem]">check</span>
            </button>
            <input
              type="text"
              value={task.title}
              onChange={(e) => updateTask(task.id, { title: e.target.value })}
              className={`w-full font-headline-md text-headline-md bg-transparent focus:outline-none focus:bg-surface-container-low rounded-lg px-2 py-1 -ml-2 ${
                task.status === 'completed'
                  ? 'line-through text-on-surface-variant'
                  : 'text-on-surface'
              }`}
            />
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-surface-container-low">
            <div>
              <label className="block font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Status
              </label>
              <select
                value={task.status}
                onChange={(e) => updateTask(task.id, { status: e.target.value as TaskStatus })}
                className="w-full h-9 px-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Priority
              </label>
              <select
                value={task.priority}
                onChange={(e) =>
                  updateTask(task.id, { priority: e.target.value as TaskPriority })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Project
              </label>
              <select
                value={task.projectId}
                onChange={(e) => updateTask(task.id, { projectId: e.target.value })}
                className="w-full h-9 px-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Assignee
              </label>
              <div className="flex items-center gap-2">
                <AssigneeAvatar assignee={assignee} size="sm" />
                <select
                  value={task.assigneeId}
                  onChange={(e) => updateTask(task.id, { assigneeId: e.target.value })}
                  className="w-full h-9 px-2 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md focus:outline-none focus:ring-2 focus:ring-primary-container"
                >
                  {assignees.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={task.dueDate}
                onChange={(e) => updateTask(task.id, { dueDate: e.target.value })}
                className="w-full h-9 px-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Story Points
              </label>
              <select
                value={task.storyPoints}
                onChange={(e) => updateTask(task.id, { storyPoints: Number(e.target.value) })}
                className="w-full h-9 px-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                {[1, 2, 3, 5, 8, 13].map((pts) => (
                  <option key={pts} value={pts}>
                    {pts} pts
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Context meta */}
          <div className="flex items-center justify-between text-body-sm font-body-sm text-on-surface-variant px-1">
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: project?.color ?? '#4f46e5' }}
              />
              <span>{project?.name}</span>
            </span>
            <span
              className={`flex items-center gap-1 font-medium ${
                dueInfo.isOverdue && task.status !== 'completed' ? 'text-error' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[1rem]">schedule</span>
              {dueInfo.label}
            </span>
          </div>

          {/* Description */}
          <div>
            <label className="block font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant mb-2 font-semibold">
              Description
            </label>
            <textarea
              rows={4}
              value={task.description}
              onChange={(e) => updateTask(task.id, { description: e.target.value })}
              placeholder="Add detailed notes or acceptance criteria..."
              className="w-full p-3 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all resize-none"
            />
          </div>

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Subtasks ({completedSubs}/{task.subtasks.length})
              </span>
              {task.subtasks.length > 0 && (
                <span className="font-label-xs text-label-xs text-primary font-semibold tabular-nums">
                  {Math.round((completedSubs / task.subtasks.length) * 100)}%
                </span>
              )}
            </div>

            <div className="space-y-1.5 mb-3">
              {task.subtasks.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => toggleSubtask(task.id, st.id)}
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-left transition-colors"
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                      st.completed
                        ? 'bg-tertiary-container text-white'
                        : 'border border-outline-variant bg-surface-container-lowest text-transparent'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[0.8rem]">check</span>
                  </span>
                  <span
                    className={`font-body-sm text-body-sm ${
                      st.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'
                    }`}
                  >
                    {st.title}
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={handleAddSubtask} className="flex gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add a subtask..."
                className="flex-1 h-9 px-3 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
              <button
                type="submit"
                className="px-3 h-9 rounded-lg bg-surface-container-high hover:bg-primary-container hover:text-on-primary text-on-surface font-label-sm text-label-sm font-semibold transition-colors"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      </aside>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDateISO } from '../data/seedData';
import { TaskPriority, TaskStatus } from '../types/taskflow';

export const NewTaskModal: React.FC = () => {
  const {
    isTaskModalOpen,
    closeNewTaskModal,
    addTask,
    projects,
    assignees,
    taskModalDefaultDate,
    taskModalDefaultStatus,
    taskModalDefaultProjectId,
  } = useTaskFlow();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [projectId, setProjectId] = useState(projects[0]?.id ?? 'design-system');
  const [assigneeId, setAssigneeId] = useState(assignees[0]?.id ?? 'alex');
  const [dueDate, setDueDate] = useState(formatDateISO(new Date()));
  const [dueTime, setDueTime] = useState('5:00 PM');
  const [storyPoints, setStoryPoints] = useState(3);
  const [tagsRaw, setTagsRaw] = useState('');
  const [isMilestone, setIsMilestone] = useState(false);

  useEffect(() => {
    if (isTaskModalOpen) {
      setTitle('');
      setDescription('');
      setStatus(taskModalDefaultStatus);
      setPriority('medium');
      setProjectId(taskModalDefaultProjectId ?? projects[0]?.id ?? 'design-system');
      setAssigneeId(assignees[0]?.id ?? 'alex');
      setDueDate(taskModalDefaultDate ?? formatDateISO(new Date()));
      setDueTime('5:00 PM');
      setStoryPoints(3);
      setTagsRaw('');
      setIsMilestone(false);
    }
  }, [
    isTaskModalOpen,
    taskModalDefaultDate,
    taskModalDefaultStatus,
    taskModalDefaultProjectId,
    projects,
    assignees,
  ]);

  if (!isTaskModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addTask({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      projectId,
      assigneeId,
      dueDate,
      dueTime: dueTime.trim() || undefined,
      storyPoints,
      tags,
      isMilestone,
    });
    closeNewTaskModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-on-surface/35 backdrop-blur-sm"
        onClick={closeNewTaskModal}
      />
      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-surface-container-lowest/95 backdrop-blur-xl border border-outline-variant/60 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.18)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-container-high">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary-fixed text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[1.15rem]">add_task</span>
            </span>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                Create New Task
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Add to Sprint 15 backlog or assign directly to a project
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeNewTaskModal}
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-[1.2rem]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
              Task title
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Implement dark mode token toggle"
              className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all"
            />
          </div>

          <div>
            <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add acceptance criteria, links, or context..."
              className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Project
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Assignee
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                {assignees.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Story Points
              </label>
              <select
                value={storyPoints}
                onChange={(e) => setStoryPoints(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              >
                {[1, 2, 3, 5, 8, 13].map((pts) => (
                  <option key={pts} value={pts}>
                    {pts} pts
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="block font-label-sm text-label-sm text-on-surface font-medium mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="UI, API, Sprint 15"
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <label className="flex items-center gap-2.5 pt-5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isMilestone}
                onChange={(e) => setIsMilestone(e.target.checked)}
                className="w-4 h-4 rounded accent-primary cursor-pointer"
              />
              <span className="font-label-md text-label-md text-on-surface">
                Mark as Sprint Milestone
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-surface-container-high">
            <button
              type="button"
              onClick={closeNewTaskModal}
              className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary font-label-md text-label-md font-semibold shadow-[0_4px_14px_0_rgba(79,70,229,0.28)] hover:brightness-105 transition-all"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

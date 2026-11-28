import React from 'react';
import { Assignee, TaskPriority, TaskStatus } from '../types/taskflow';
import { formatDateISO } from '../data/seedData';

export const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  if (priority === 'high') {
    return (
      <span className="px-2 py-0.5 rounded-md bg-error-container text-error font-label-xs text-label-xs font-semibold">
        High Priority
      </span>
    );
  }
  if (priority === 'medium') {
    return (
      <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 font-label-xs text-label-xs font-semibold">
        Medium
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-md bg-surface-container-highest text-outline font-label-xs text-label-xs font-semibold">
      Low
    </span>
  );
};

export const StatusBadge: React.FC<{ status: TaskStatus }> = ({ status }) => {
  switch (status) {
    case 'in_progress':
      return (
        <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-primary font-label-xs text-label-xs font-semibold whitespace-nowrap">
          In Progress
        </span>
      );
    case 'in_review':
      return (
        <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-xs text-label-xs font-semibold whitespace-nowrap">
          In Review
        </span>
      );
    case 'completed':
      return (
        <span className="px-2.5 py-1 rounded-full bg-tertiary-fixed/70 text-tertiary font-label-xs text-label-xs font-semibold whitespace-nowrap">
          Completed
        </span>
      );
    default:
      return (
        <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface font-label-xs text-label-xs font-semibold whitespace-nowrap">
          To Do
        </span>
      );
  }
};

export const AssigneeAvatar: React.FC<{
  assignee?: Assignee;
  size?: 'sm' | 'md';
}> = ({ assignee, size = 'sm' }) => {
  const dim = size === 'md' ? 'w-8 h-8 text-xs' : 'w-6 h-6 text-[10px]';
  if (!assignee) {
    return (
      <div
        className={`${dim} rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center font-bold flex-shrink-0`}
      >
        ?
      </div>
    );
  }
  return (
    <div
      className={`${dim} rounded-full text-white flex items-center justify-center font-bold flex-shrink-0 shadow-sm`}
      style={{ backgroundColor: assignee.avatarColor }}
      title={`${assignee.name} • ${assignee.role}`}
    >
      {assignee.initials}
    </div>
  );
};

export function formatFriendlyDue(dueDate: string, dueTime?: string | null): {
  label: string;
  isOverdue: boolean;
  isToday: boolean;
} {
  const today = new Date();
  const todayStr = formatDateISO(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = formatDateISO(tomorrow);

  const isToday = dueDate === todayStr;
  const isOverdue = dueDate < todayStr;

  let dayLabel = dueDate;
  if (dueDate === todayStr) {
    dayLabel = 'Today';
  } else if (dueDate === tomorrowStr) {
    dayLabel = 'Tomorrow';
  } else {
    const parsed = new Date(`${dueDate}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      dayLabel = parsed.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  }

  return {
    label: dueTime ? `${dayLabel}, ${dueTime}` : dayLabel,
    isOverdue,
    isToday,
  };
}

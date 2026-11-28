export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'completed';

export type NavSection =
  | 'overview'
  | 'my-tasks'
  | 'today'
  | 'upcoming'
  | 'completed'
  | 'calendar'
  | 'settings'
  | `project:${string}`;

export type ViewMode = 'list' | 'kanban';

export interface Subtask {
  id: string;
  taskId?: string;
  title: string;
  completed: boolean;
  position?: number;
}

export interface Assignee {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  role: string;
  avatarColor: string;
  avatarUrl?: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  description: string;
  squad: string;
}

export interface Task {
  id: string;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId: string;
  assigneeName?: string;
  assigneeInitials?: string;
  assigneeColor?: string;
  startDate?: string | null;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string | null;
  storyPoints: number;
  subtasks: Subtask[];
  tags: string[];
  createdAt: string;
  completedAt?: string | null;
  isMilestone?: boolean;
}

export interface ActivityItem {
  id: string;
  actorName: string;
  action: string;
  targetTitle: string;
  meta: string;
  dotColor: 'tertiary' | 'secondary' | 'primary' | 'outline';
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  taskId?: string;
}

export interface WorkspaceSettings {
  workspaceName: string;
  sprintName: string;
  sprintDay: number;
  sprintTotalDays: number;
  sprintGoalTitle: string;
  sprintTargetPoints: number;
  userName: string;
  userEmail: string;
  userRole: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  userId: string;
  email: string;
  name: string;
}

export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  inReviewTasks: number;
  todoTasks: number;
  overdueTasks: number;
  completionPercentage: number;
  priorityDistribution: {
    high: number;
    medium: number;
    low: number;
    totalOpen: number;
  };
  sprintProgress: {
    completedPoints: number;
    targetPoints: number;
    percentage: number;
  };
  weeklyProductivity: {
    date: string;
    label: string;
    completed: number;
    target: number;
    isToday: boolean;
  }[];
  upcomingDeadlines: Task[];
}

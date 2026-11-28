import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Session } from '@supabase/supabase-js';
import {
  ActivityItem,
  Assignee,
  AuthState,
  DashboardStats,
  NavSection,
  NotificationItem,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  ViewMode,
  WorkspaceSettings,
} from '../types/taskflow';
import { DEFAULT_SETTINGS, formatDateISO } from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  apiClient,
  extractApiErrorMessage,
  registerUnauthorizedHandler,
} from '../lib/api';

const LEGACY_STORAGE_KEY = 'taskflow_app_state_v1';
const VIEW_MODE_STORAGE_KEY = 'taskflow_ui_view_mode';

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId: string;
  dueDate: string;
  dueTime?: string;
  storyPoints: number;
  tags: string[];
  isMilestone?: boolean;
}

interface BackendSubtask {
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
  position: number;
}

interface BackendTask {
  id: string;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId: string;
  assigneeName: string;
  assigneeInitials: string;
  assigneeColor: string;
  startDate?: string | null;
  dueDate: string;
  dueTime?: string | null;
  storyPoints: number;
  tags: string[];
  isMilestone: boolean;
  createdAt: string;
  completedAt?: string | null;
  subtasks?: BackendSubtask[];
}

interface BackendProject {
  id: string;
  name: string;
  color: string;
  description: string;
  squad: string;
}

interface BackendActivity {
  id: string;
  actorName: string;
  action: string;
  targetTitle: string;
  meta: string;
  dotColor: string;
  createdAt: string;
}

interface BackendProfile {
  id: string;
  email: string;
  fullName: string;
  role: string;
  preferences?: {
    workspaceName: string;
    sprintName: string;
    sprintDay: number;
    sprintTotalDays: number;
    sprintGoalTitle: string;
    sprintTargetPoints: number;
  } | null;
}

interface LegacyLocalPayload {
  projects?: {
    id: string;
    name: string;
    color: string;
    description: string;
    squad: string;
  }[];
  tasks?: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    projectId?: string;
    dueDate: string;
    dueTime?: string | null;
    storyPoints: number;
    tags: string[];
    isMilestone?: boolean;
    subtasks?: { title: string; completed: boolean }[];
  }[];
}

function normalizeDateOnly(value?: string | null): string {
  if (!value) return formatDateISO(new Date());
  return value.slice(0, 10);
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function mapBackendTask(t: BackendTask): Task {
  return {
    id: t.id,
    code: t.code,
    title: t.title,
    description: t.description ?? '',
    status: t.status,
    priority: t.priority,
    projectId: t.projectId,
    assigneeId: t.assigneeId || 'me',
    assigneeName: t.assigneeName,
    assigneeInitials: t.assigneeInitials,
    assigneeColor: t.assigneeColor,
    startDate: t.startDate ? normalizeDateOnly(t.startDate) : null,
    dueDate: normalizeDateOnly(t.dueDate),
    dueTime: t.dueTime ?? undefined,
    storyPoints: t.storyPoints,
    tags: Array.isArray(t.tags) ? t.tags : [],
    isMilestone: Boolean(t.isMilestone),
    createdAt: normalizeDateOnly(t.createdAt),
    completedAt: t.completedAt ? normalizeDateOnly(t.completedAt) : null,
    subtasks: (t.subtasks ?? []).map((st) => ({
      id: st.id,
      taskId: st.taskId,
      title: st.title,
      completed: st.completed,
      position: st.position,
    })),
  };
}

function mapBackendActivity(a: BackendActivity): ActivityItem {
  const dotColor =
    a.dotColor === 'tertiary' ||
    a.dotColor === 'secondary' ||
    a.dotColor === 'outline'
      ? a.dotColor
      : 'primary';
  const rel = formatRelativeTime(a.createdAt);
  return {
    id: a.id,
    actorName: a.actorName,
    action: a.action,
    targetTitle: a.targetTitle,
    meta: a.meta ? `${rel} • ${a.meta}` : rel,
    dotColor,
    timestamp: a.createdAt,
  };
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'TF'
  );
}

interface TaskFlowContextValue {
  auth: AuthState;
  isSupabaseConfigured: boolean;
  isLoadingAuth: boolean;
  isLoadingData: boolean;
  apiError: string | null;
  clearApiError: () => void;
  tasks: Task[];
  projects: Project[];
  assignees: Assignee[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  settings: WorkspaceSettings;
  dashboardStats: DashboardStats | null;
  activeNav: NavSection;
  viewMode: ViewMode;
  searchQuery: string;
  selectedTaskId: string | null;
  isTaskModalOpen: boolean;
  taskModalDefaultDate: string | null;
  taskModalDefaultStatus: TaskStatus;
  taskModalDefaultProjectId: string | null;
  isCommandPaletteOpen: boolean;
  toastMessage: string | null;
  pendingLocalMigrationCount: number;
  isMigratingLocal: boolean;
  setActiveNav: (nav: NavSection) => void;
  setViewMode: (mode: ViewMode) => void;
  setSearchQuery: (q: string) => void;
  setSelectedTaskId: (id: string | null) => void;
  openNewTaskModal: (opts?: {
    date?: string;
    status?: TaskStatus;
    projectId?: string;
  }) => void;
  closeNewTaskModal: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUpWithPassword: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
  addTask: (input: TaskInput) => Promise<Task | null>;
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  toggleSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  addSubtask: (taskId: string, title: string) => Promise<void>;
  addProject: (name: string, color: string, description: string) => Promise<Project | null>;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  updateSettings: (patch: Partial<WorkspaceSettings>) => Promise<void>;
  migrateLocalTasks: () => Promise<void>;
  dismissLocalMigration: () => void;
  showToast: (msg: string) => void;
}

const TaskFlowContext = createContext<TaskFlowContextValue | null>(null);

export const TaskFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    userId: '',
    email: '',
    name: '',
  });
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(new Set());
  const [settings, setSettings] = useState<WorkspaceSettings>(DEFAULT_SETTINGS);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [viewMode, setViewModeState] = useState<ViewMode>(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      return saved === 'kanban' ? 'kanban' : 'list';
    } catch {
      return 'list';
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskModalDefaultDate, setTaskModalDefaultDate] = useState<string | null>(null);
  const [taskModalDefaultStatus, setTaskModalDefaultStatus] = useState<TaskStatus>('todo');
  const [taskModalDefaultProjectId, setTaskModalDefaultProjectId] = useState<string | null>(null);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingLocalMigrationCount, setPendingLocalMigrationCount] = useState(0);
  const [isMigratingLocal, setIsMigratingLocal] = useState(false);

  const realtimeDebounceRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  }, []);

  const clearApiError = useCallback(() => setApiError(null), []);

  const setViewMode = useCallback((mode: ViewMode) => {
    setViewModeState(mode);
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore UI preference storage errors
    }
  }, []);

  const assignees: Assignee[] = useMemo(() => {
    const meName = settings.userName || auth.name || 'Me';
    const meId = auth.userId || 'me';
    return [
      {
        id: meId,
        name: meName,
        shortName: meName.split(' ')[0] || meName,
        initials: getInitials(meName),
        role: settings.userRole || 'Workspace Owner',
        avatarColor: '#4F46E5',
      },
      {
        id: 'sarah',
        name: 'Sarah Kim',
        shortName: 'Sarah K.',
        initials: 'SK',
        role: 'Backend Engineer',
        avatarColor: '#8A4CFC',
      },
      {
        id: 'david',
        name: 'David Lee',
        shortName: 'David L.',
        initials: 'DL',
        role: 'Product Designer',
        avatarColor: '#3525CD',
      },
      {
        id: 'elena',
        name: 'Elena Rostova',
        shortName: 'Elena R.',
        initials: 'ER',
        role: 'Product Lead',
        avatarColor: '#006E4B',
      },
    ];
  }, [auth.userId, auth.name, settings.userName, settings.userRole]);

  const notifications: NotificationItem[] = useMemo(() => {
    const todayISO = formatDateISO(new Date());
    const items: NotificationItem[] = [];

    const overdue = tasks.filter((t) => t.status !== 'completed' && t.dueDate < todayISO);
    if (overdue.length > 0) {
      const id = `notif-overdue-${overdue.length}`;
      items.push({
        id,
        title: `${overdue.length} overdue task${overdue.length > 1 ? 's' : ''} need attention`,
        description: overdue.map((t) => t.title).slice(0, 2).join(' • '),
        time: 'Active',
        read: readNotifIds.has(id),
        taskId: overdue[0].id,
      });
    }

    const dueToday = tasks.filter((t) => t.status !== 'completed' && t.dueDate === todayISO);
    dueToday.slice(0, 2).forEach((t) => {
      const id = `notif-today-${t.id}`;
      items.push({
        id,
        title: `Due today: ${t.title}`,
        description: t.dueTime ? `Due at ${t.dueTime}` : 'Scheduled for today',
        time: 'Today',
        read: readNotifIds.has(id),
        taskId: t.id,
      });
    });

    activities.slice(0, 2).forEach((a) => {
      const id = `notif-act-${a.id}`;
      items.push({
        id,
        title: `${a.actorName} ${a.action} "${a.targetTitle}"`,
        description: a.meta,
        time: a.meta.split('•')[0]?.trim() || 'Recent',
        read: readNotifIds.has(id),
      });
    });

    return items;
  }, [tasks, activities, readNotifIds]);

  const checkPendingLegacyMigration = useCallback((userId: string) => {
    try {
      const dismissedKey = `taskflow_migrated_for_${userId}`;
      if (localStorage.getItem(dismissedKey)) {
        setPendingLocalMigrationCount(0);
        return;
      }
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) {
        setPendingLocalMigrationCount(0);
        return;
      }
      const parsed = JSON.parse(raw) as LegacyLocalPayload;
      const count = Array.isArray(parsed.tasks) ? parsed.tasks.length : 0;
      setPendingLocalMigrationCount(count);
    } catch {
      setPendingLocalMigrationCount(0);
    }
  }, []);

  const refreshStatsAndActivity = useCallback(async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        apiClient.get<{ data: DashboardStats }>('/dashboard/stats'),
        apiClient.get<{ data: BackendActivity[] }>('/activity'),
      ]);
      const statsData = statsRes.data.data;
      setDashboardStats({
        ...statsData,
        upcomingDeadlines: (statsData.upcomingDeadlines ?? []).map((t) =>
          mapBackendTask(t as unknown as BackendTask)
        ),
      });
      setActivities((activityRes.data.data ?? []).map(mapBackendActivity));
    } catch (err) {
      setApiError(extractApiErrorMessage(err, 'Failed to refresh dashboard statistics'));
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setIsLoadingData(true);
    setApiError(null);
    try {
      const [meRes, projectsRes, tasksRes, statsRes, activityRes] = await Promise.all([
        apiClient.get<{ data: BackendProfile }>('/auth/me'),
        apiClient.get<{ data: BackendProject[] }>('/projects'),
        apiClient.get<{ data: BackendTask[] }>('/tasks', { params: { limit: 200 } }),
        apiClient.get<{ data: DashboardStats }>('/dashboard/stats'),
        apiClient.get<{ data: BackendActivity[] }>('/activity'),
      ]);

      const profile = meRes.data.data;
      const prefs = profile.preferences;

      setSettings({
        workspaceName: prefs?.workspaceName ?? DEFAULT_SETTINGS.workspaceName,
        sprintName: prefs?.sprintName ?? DEFAULT_SETTINGS.sprintName,
        sprintDay: prefs?.sprintDay ?? DEFAULT_SETTINGS.sprintDay,
        sprintTotalDays: prefs?.sprintTotalDays ?? DEFAULT_SETTINGS.sprintTotalDays,
        sprintGoalTitle: prefs?.sprintGoalTitle ?? DEFAULT_SETTINGS.sprintGoalTitle,
        sprintTargetPoints: prefs?.sprintTargetPoints ?? DEFAULT_SETTINGS.sprintTargetPoints,
        userName: profile.fullName,
        userEmail: profile.email,
        userRole: profile.role,
      });

      setProjects(
        (projectsRes.data.data ?? []).map((p) => ({
          id: p.id,
          name: p.name,
          color: p.color,
          description: p.description,
          squad: p.squad,
        }))
      );

      setTasks((tasksRes.data.data ?? []).map(mapBackendTask));

      const statsData = statsRes.data.data;
      setDashboardStats({
        ...statsData,
        upcomingDeadlines: (statsData.upcomingDeadlines ?? []).map((t) =>
          mapBackendTask(t as unknown as BackendTask)
        ),
      });

      setActivities((activityRes.data.data ?? []).map(mapBackendActivity));
    } catch (err) {
      setApiError(extractApiErrorMessage(err, 'Unable to load workspace data from server'));
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  // Initialize Supabase auth listener
  useEffect(() => {
    if (!supabase) {
      setIsLoadingAuth(false);
      return;
    }

    let mounted = true;

    const applySession = async (session: Session | null) => {
      if (!mounted) return;
      if (session?.user) {
        const meta = (session.user.user_metadata ?? {}) as Record<string, unknown>;
        const name =
          (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
          (typeof meta.name === 'string' && meta.name.trim()) ||
          session.user.email?.split('@')[0] ||
          'TaskFlow User';

        setAuth({
          isAuthenticated: true,
          userId: session.user.id,
          email: session.user.email ?? '',
          name,
        });
        checkPendingLegacyMigration(session.user.id);
        await refreshAll();
      } else {
        setAuth({ isAuthenticated: false, userId: '', email: '', name: '' });
        setTasks([]);
        setProjects([]);
        setActivities([]);
        setDashboardStats(null);
        setSelectedTaskId(null);
        setPendingLocalMigrationCount(0);
      }
      if (mounted) setIsLoadingAuth(false);
    };

    supabase.auth.getSession().then(({ data }) => {
      applySession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    registerUnauthorizedHandler(() => {
      setApiError('Your session expired. Please sign in again.');
      supabase?.auth.signOut();
    });

    return () => {
      mounted = false;
      registerUnauthorizedHandler(null);
      listener.subscription.unsubscribe();
    };
  }, [checkPendingLegacyMigration, refreshAll]);

  // Real-time task synchronization via Supabase Realtime (scoped strictly to authenticated userId)
  useEffect(() => {
    if (!supabase || !auth.isAuthenticated || !auth.userId) return;

    const client = supabase;
    const channel = client
      .channel(`taskflow-sync-${auth.userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `user_id=eq.${auth.userId}`,
        },
        () => {
          if (realtimeDebounceRef.current) {
            window.clearTimeout(realtimeDebounceRef.current);
          }
          realtimeDebounceRef.current = window.setTimeout(() => {
            refreshAll();
          }, 450);
        }
      )
      .subscribe();

    return () => {
      if (realtimeDebounceRef.current) {
        window.clearTimeout(realtimeDebounceRef.current);
      }
      client.removeChannel(channel);
    };
  }, [auth.isAuthenticated, auth.userId, refreshAll]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (auth.isAuthenticated) {
          setCommandPaletteOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [auth.isAuthenticated]);

  const signInWithPassword = async (email: string, password: string) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(error.message);
  };

  const signUpWithPassword = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ needsEmailConfirmation: boolean }> => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim() || email.split('@')[0],
        },
      },
    });
    if (error) throw new Error(error.message);
    return { needsEmailConfirmation: !data.session };
  };

  const signInWithGoogle = async () => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw new Error(error.message);
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuth({ isAuthenticated: false, userId: '', email: '', name: '' });
    setSelectedTaskId(null);
    setCommandPaletteOpen(false);
  };

  const openNewTaskModal = (opts?: {
    date?: string;
    status?: TaskStatus;
    projectId?: string;
  }) => {
    setTaskModalDefaultDate(opts?.date ?? null);
    setTaskModalDefaultStatus(opts?.status ?? 'todo');
    setTaskModalDefaultProjectId(opts?.projectId ?? null);
    setIsTaskModalOpen(true);
  };

  const closeNewTaskModal = () => {
    setIsTaskModalOpen(false);
    setTaskModalDefaultDate(null);
    setTaskModalDefaultProjectId(null);
  };

  const addTask = async (input: TaskInput): Promise<Task | null> => {
    const assignee = assignees.find((a) => a.id === input.assigneeId) ?? assignees[0];
    try {
      const res = await apiClient.post<{ data: BackendTask }>('/tasks', {
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        projectId: input.projectId,
        assigneeId: assignee?.id ?? auth.userId,
        assigneeName: assignee?.name ?? settings.userName,
        assigneeInitials: assignee?.initials ?? getInitials(settings.userName),
        assigneeColor: assignee?.avatarColor ?? '#4f46e5',
        dueDate: input.dueDate,
        dueTime: input.dueTime ?? null,
        storyPoints: input.storyPoints,
        tags: input.tags,
        isMilestone: Boolean(input.isMilestone),
      });
      const created = mapBackendTask(res.data.data);
      setTasks((prev) => [created, ...prev]);
      showToast(`Created "${created.title}"`);
      void refreshStatsAndActivity();
      return created;
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to create task');
      setApiError(msg);
      showToast(msg);
      return null;
    }
  };

  const updateTask = async (id: string, patch: Partial<Task>) => {
    const previous = tasks;
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    // Optimistic update for responsive Kanban drag-and-drop and editing
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );

    try {
      const keys = Object.keys(patch);
      let res;
      if (keys.length === 1 && patch.status) {
        res = await apiClient.patch<{ data: BackendTask }>(`/tasks/${id}/status`, {
          status: patch.status,
        });
      } else {
        const assignee = patch.assigneeId
          ? assignees.find((a) => a.id === patch.assigneeId)
          : undefined;
        res = await apiClient.put<{ data: BackendTask }>(`/tasks/${id}`, {
          ...(patch.title !== undefined ? { title: patch.title } : {}),
          ...(patch.description !== undefined ? { description: patch.description } : {}),
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
          ...(patch.projectId !== undefined ? { projectId: patch.projectId } : {}),
          ...(patch.assigneeId !== undefined
            ? {
                assigneeId: patch.assigneeId,
                ...(assignee
                  ? {
                      assigneeName: assignee.name,
                      assigneeInitials: assignee.initials,
                      assigneeColor: assignee.avatarColor,
                    }
                  : {}),
              }
            : {}),
          ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}),
          ...(patch.dueTime !== undefined ? { dueTime: patch.dueTime } : {}),
          ...(patch.storyPoints !== undefined ? { storyPoints: patch.storyPoints } : {}),
          ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
          ...(patch.isMilestone !== undefined ? { isMilestone: patch.isMilestone } : {}),
        });
      }

      const updated = mapBackendTask(res.data.data);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      void refreshStatsAndActivity();
    } catch (err) {
      setTasks(previous);
      const msg = extractApiErrorMessage(err, 'Failed to update task');
      setApiError(msg);
      showToast(msg);
    }
  };

  const deleteTask = async (id: string) => {
    const previous = tasks;
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (selectedTaskId === id) setSelectedTaskId(null);

    try {
      await apiClient.delete(`/tasks/${id}`);
      if (target) showToast(`Deleted "${target.title}"`);
      void refreshStatsAndActivity();
    } catch (err) {
      setTasks(previous);
      const msg = extractApiErrorMessage(err, 'Failed to delete task');
      setApiError(msg);
      showToast(msg);
    }
  };

  const toggleTaskComplete = async (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const nextStatus: TaskStatus = target.status === 'completed' ? 'todo' : 'completed';
    await updateTask(id, { status: nextStatus });
    showToast(
      nextStatus === 'completed'
        ? `Completed "${target.title}"`
        : `Reopened "${target.title}"`
    );
  };

  const toggleSubtask = async (taskId: string, subtaskId: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    const targetSub = targetTask?.subtasks.find((s) => s.id === subtaskId);
    if (!targetSub) return;

    const nextCompleted = !targetSub.completed;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: nextCompleted } : s
              ),
            }
          : t
      )
    );

    try {
      await apiClient.put(`/subtasks/${subtaskId}`, { completed: nextCompleted });
    } catch (err) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: t.subtasks.map((s) =>
                  s.id === subtaskId ? { ...s, completed: targetSub.completed } : s
                ),
              }
            : t
        )
      );
      showToast(extractApiErrorMessage(err, 'Failed to update subtask'));
    }
  };

  const addSubtask = async (taskId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    try {
      const res = await apiClient.post<{ data: BackendSubtask }>(
        `/tasks/${taskId}/subtasks`,
        { title: trimmed }
      );
      const created = res.data.data;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: [
                  ...t.subtasks,
                  {
                    id: created.id,
                    taskId: created.taskId,
                    title: created.title,
                    completed: created.completed,
                    position: created.position,
                  },
                ],
              }
            : t
        )
      );
    } catch (err) {
      showToast(extractApiErrorMessage(err, 'Failed to add subtask'));
    }
  };

  const addProject = async (
    name: string,
    color: string,
    description: string
  ): Promise<Project | null> => {
    try {
      const res = await apiClient.post<{ data: BackendProject }>('/projects', {
        name: name.trim(),
        color,
        description: description.trim(),
        squad: 'Product',
      });
      const proj = res.data.data;
      setProjects((prev) => [...prev, proj]);
      showToast(`Project "${proj.name}" created`);
      void refreshStatsAndActivity();
      return proj;
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to create project');
      setApiError(msg);
      showToast(msg);
      return null;
    }
  };

  const markAllNotificationsRead = () => {
    setReadNotifIds(new Set(notifications.map((n) => n.id)));
  };

  const markNotificationRead = (id: string) => {
    setReadNotifIds((prev) => new Set(prev).add(id));
  };

  const updateSettings = async (patch: Partial<WorkspaceSettings>) => {
    try {
      const profilePromises: Promise<unknown>[] = [];

      if (
        patch.userName !== undefined ||
        patch.userRole !== undefined
      ) {
        profilePromises.push(
          apiClient.put('/auth/me', {
            ...(patch.userName !== undefined ? { fullName: patch.userName } : {}),
            ...(patch.userRole !== undefined ? { role: patch.userRole } : {}),
          })
        );
      }

      if (
        patch.workspaceName !== undefined ||
        patch.sprintName !== undefined ||
        patch.sprintDay !== undefined ||
        patch.sprintTotalDays !== undefined ||
        patch.sprintGoalTitle !== undefined ||
        patch.sprintTargetPoints !== undefined
      ) {
        profilePromises.push(
          apiClient.put('/settings', {
            ...(patch.workspaceName !== undefined
              ? { workspaceName: patch.workspaceName }
              : {}),
            ...(patch.sprintName !== undefined ? { sprintName: patch.sprintName } : {}),
            ...(patch.sprintDay !== undefined ? { sprintDay: patch.sprintDay } : {}),
            ...(patch.sprintTotalDays !== undefined
              ? { sprintTotalDays: patch.sprintTotalDays }
              : {}),
            ...(patch.sprintGoalTitle !== undefined
              ? { sprintGoalTitle: patch.sprintGoalTitle }
              : {}),
            ...(patch.sprintTargetPoints !== undefined
              ? { sprintTargetPoints: patch.sprintTargetPoints }
              : {}),
          })
        );
      }

      await Promise.all(profilePromises);
      setSettings((prev) => ({ ...prev, ...patch }));
      if (patch.userName) {
        setAuth((prev) => ({ ...prev, name: patch.userName ?? prev.name }));
      }
      showToast('Workspace settings saved');
      void refreshStatsAndActivity();
    } catch (err) {
      showToast(extractApiErrorMessage(err, 'Failed to save workspace settings'));
    }
  };

  const migrateLocalTasks = async () => {
    if (!auth.userId) return;
    setIsMigratingLocal(true);
    try {
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) {
        setPendingLocalMigrationCount(0);
        return;
      }
      const parsed = JSON.parse(raw) as LegacyLocalPayload;
      const projectsPayload = (parsed.projects ?? []).map((p) => ({
        legacyId: p.id,
        name: p.name,
        color: p.color || '#4f46e5',
        description: p.description || '',
        squad: p.squad || 'Product',
      }));
      const tasksPayload = (parsed.tasks ?? []).map((t) => ({
        title: t.title,
        description: t.description || '',
        status: t.status || 'todo',
        priority: t.priority || 'medium',
        legacyProjectId: t.projectId,
        dueDate: normalizeDateOnly(t.dueDate),
        dueTime: t.dueTime ?? null,
        storyPoints: t.storyPoints ?? 3,
        tags: t.tags ?? [],
        isMilestone: Boolean(t.isMilestone),
        subtasks: (t.subtasks ?? []).map((s) => ({
          title: s.title,
          completed: Boolean(s.completed),
        })),
      }));

      const res = await apiClient.post<{ data: { importedTasks: number } }>(
        '/migration/import-local',
        { projects: projectsPayload, tasks: tasksPayload }
      );

      localStorage.setItem(`taskflow_migrated_for_${auth.userId}`, 'done');
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      setPendingLocalMigrationCount(0);
      await refreshAll();
      showToast(`Imported ${res.data.data.importedTasks} local task(s) into your account`);
    } catch (err) {
      showToast(extractApiErrorMessage(err, 'Failed to migrate local browser tasks'));
    } finally {
      setIsMigratingLocal(false);
    }
  };

  const dismissLocalMigration = () => {
    if (auth.userId) {
      localStorage.setItem(`taskflow_migrated_for_${auth.userId}`, 'dismissed');
    }
    setPendingLocalMigrationCount(0);
  };

  return (
    <TaskFlowContext.Provider
      value={{
        auth,
        isSupabaseConfigured,
        isLoadingAuth,
        isLoadingData,
        apiError,
        clearApiError,
        tasks,
        projects,
        assignees,
        activities,
        notifications,
        settings,
        dashboardStats,
        activeNav,
        viewMode,
        searchQuery,
        selectedTaskId,
        isTaskModalOpen,
        taskModalDefaultDate,
        taskModalDefaultStatus,
        taskModalDefaultProjectId,
        isCommandPaletteOpen,
        toastMessage,
        pendingLocalMigrationCount,
        isMigratingLocal,
        setActiveNav,
        setViewMode,
        setSearchQuery,
        setSelectedTaskId,
        openNewTaskModal,
        closeNewTaskModal,
        setCommandPaletteOpen,
        signInWithPassword,
        signUpWithPassword,
        signInWithGoogle,
        signOut,
        refreshAll,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        toggleSubtask,
        addSubtask,
        addProject,
        markAllNotificationsRead,
        markNotificationRead,
        updateSettings,
        migrateLocalTasks,
        dismissLocalMigration,
        showToast,
      }}
    >
      {children}
    </TaskFlowContext.Provider>
  );
};

export function useTaskFlow(): TaskFlowContextValue {
  const ctx = useContext(TaskFlowContext);
  if (!ctx) {
    throw new Error('useTaskFlow must be used inside TaskFlowProvider');
  }
  return ctx;
}

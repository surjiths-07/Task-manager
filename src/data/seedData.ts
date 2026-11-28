import {
  ActivityItem,
  Assignee,
  NotificationItem,
  Project,
  Task,
  WorkspaceSettings,
} from '../types/taskflow';

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetDateISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDateISO(d);
}

export const SEED_ASSIGNEES: Assignee[] = [
  {
    id: 'alex',
    name: 'Alex Morgan',
    shortName: 'Alex M.',
    initials: 'AM',
    role: 'Lead Product Manager',
    avatarColor: '#4F46E5',
  },
  {
    id: 'sarah',
    name: 'Sarah Kim',
    shortName: 'Sarah K.',
    initials: 'SK',
    role: 'Staff Backend Engineer',
    avatarColor: '#8A4CFC',
  },
  {
    id: 'david',
    name: 'David Lee',
    shortName: 'David L.',
    initials: 'DL',
    role: 'Growth & Brand Designer',
    avatarColor: '#3525CD',
  },
  {
    id: 'elena',
    name: 'Elena Rostova',
    shortName: 'Elena R.',
    initials: 'ER',
    role: 'Product Researcher',
    avatarColor: '#006E4B',
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'design-system',
    name: 'Design System',
    color: '#3525cd',
    description: 'Kinetic Clarity tokens, component primitives, and accessibility specs.',
    squad: 'Core UI',
  },
  {
    id: 'mobile-app',
    name: 'Mobile App v2',
    color: '#712ae2',
    description: 'iOS & Android companion experience, SSO auth, and offline sync.',
    squad: 'Mobile',
  },
  {
    id: 'marketing-q3',
    name: 'Marketing Q3',
    color: '#4edea3',
    description: 'Launch campaigns, conversion A/B tests, and interactive product tours.',
    squad: 'Growth',
  },
  {
    id: 'product-discovery',
    name: 'Product Discovery',
    color: '#4f46e5',
    description: 'Customer discovery interviews, workflow telemetry, and sprint roadmap.',
    squad: 'Product',
  },
];

export function createSeedTasks(): Task[] {
  return [
    {
      id: 't-101',
      code: 'TF-101',
      title: 'Design System v2.4 Token Audit',
      description:
        'Audit color contrast ratios, semantic surface tokens, and typography scale across all Kinetic Clarity components before release freeze.',
      status: 'in_progress',
      priority: 'high',
      projectId: 'design-system',
      assigneeId: 'alex',
      dueDate: offsetDateISO(0),
      dueTime: '5:00 PM',
      storyPoints: 5,
      tags: ['Tokens', 'Accessibility'],
      isMilestone: true,
      createdAt: offsetDateISO(-4),
      subtasks: [
        { id: 'st-1', title: 'Verify WCAG AA contrast on surface-container-low', completed: true },
        { id: 'st-2', title: 'Sync Figma variables with Tailwind config', completed: true },
        { id: 'st-3', title: 'Publish changelog notes for squad leads', completed: false },
      ],
    },
    {
      id: 't-102',
      code: 'TF-102',
      title: 'Refactor Auth Middleware for SSO',
      description:
        'Consolidate OAuth2 + SAML session verification into a unified edge middleware with automatic refresh token rotation.',
      status: 'in_review',
      priority: 'high',
      projectId: 'mobile-app',
      assigneeId: 'sarah',
      dueDate: offsetDateISO(1),
      dueTime: '2:00 PM',
      storyPoints: 8,
      tags: ['Security', 'SSO'],
      isMilestone: true,
      createdAt: offsetDateISO(-5),
      subtasks: [
        { id: 'st-4', title: 'Add PKCE validation for mobile deep links', completed: true },
        { id: 'st-5', title: 'Write integration tests for expired refresh tokens', completed: true },
        { id: 'st-6', title: 'Final security sign-off review', completed: false },
      ],
    },
    {
      id: 't-103',
      code: 'TF-103',
      title: 'Q3 Marketing Landing Page A/B Test',
      description:
        'Compare interactive sprint velocity hero variant against static product tour for self-serve signup conversion.',
      status: 'todo',
      priority: 'medium',
      projectId: 'marketing-q3',
      assigneeId: 'david',
      dueDate: offsetDateISO(4),
      dueTime: '11:00 AM',
      storyPoints: 3,
      tags: ['Experiment', 'Web'],
      createdAt: offsetDateISO(-3),
      subtasks: [
        { id: 'st-7', title: 'Configure PostHog feature flag split 50/50', completed: true },
        { id: 'st-8', title: 'QA responsive hero breakpoint at 1280px', completed: false },
      ],
    },
    {
      id: 't-104',
      code: 'TF-104',
      title: 'Weekly Customer Discovery Interviews',
      description:
        'Conduct 5 structured discovery sessions with engineering leads evaluating Sprint 15 roadmap priorities.',
      status: 'todo',
      priority: 'low',
      projectId: 'product-discovery',
      assigneeId: 'elena',
      dueDate: offsetDateISO(6),
      dueTime: '3:30 PM',
      storyPoints: 2,
      tags: ['Research'],
      createdAt: offsetDateISO(-2),
      subtasks: [
        { id: 'st-9', title: 'Send calendar invites and prep script', completed: true },
        { id: 'st-10', title: 'Synthesize interview notes in Notion', completed: false },
      ],
    },
    {
      id: 't-105',
      code: 'TF-105',
      title: 'Design iOS Widgets & Lockscreen Glance',
      description:
        'Create compact Today queue and sprint progress widgets adhering to iOS WidgetKit spacing and Kinetic Clarity colors.',
      status: 'in_progress',
      priority: 'medium',
      projectId: 'mobile-app',
      assigneeId: 'alex',
      dueDate: offsetDateISO(0),
      dueTime: '6:30 PM',
      storyPoints: 5,
      tags: ['iOS', 'UI'],
      createdAt: offsetDateISO(-3),
      subtasks: [
        { id: 'st-11', title: 'Small 2x2 Today count widget', completed: true },
        { id: 'st-12', title: 'Medium 4x2 priority list widget', completed: false },
      ],
    },
    {
      id: 't-106',
      code: 'TF-106',
      title: 'Client Escalation SLA Webhook Retry',
      description:
        'Fix exponential backoff jitter on webhook delivery queue so SLA alerts trigger within 6 hours without dropping retries.',
      status: 'in_progress',
      priority: 'high',
      projectId: 'mobile-app',
      assigneeId: 'sarah',
      dueDate: offsetDateISO(-1),
      dueTime: '4:00 PM',
      storyPoints: 5,
      tags: ['Blocker', 'API'],
      isMilestone: true,
      createdAt: offsetDateISO(-6),
      subtasks: [
        { id: 'st-13', title: 'Reproduce dead-letter queue stall locally', completed: true },
        { id: 'st-14', title: 'Deploy patched worker to staging', completed: false },
      ],
    },
    {
      id: 't-107',
      code: 'TF-107',
      title: 'Command Palette Keyboard Navigation',
      description:
        'Support Cmd+K / Ctrl+K shortcut, fuzzy task filtering, arrow-key selection, and quick jump to projects.',
      status: 'in_review',
      priority: 'medium',
      projectId: 'design-system',
      assigneeId: 'alex',
      dueDate: offsetDateISO(0),
      dueTime: '4:00 PM',
      storyPoints: 3,
      tags: ['UX', 'Shortcuts'],
      createdAt: offsetDateISO(-4),
      subtasks: [
        { id: 'st-15', title: 'Add keyboard focus trap', completed: true },
        { id: 'st-16', title: 'Verify Escape and Enter handlers', completed: true },
      ],
    },
    {
      id: 't-108',
      code: 'TF-108',
      title: 'Legacy Notification Banner Deprecation',
      description:
        'Replace legacy toast stack with frosted glass notification tray and unread indicator badge.',
      status: 'todo',
      priority: 'high',
      projectId: 'design-system',
      assigneeId: 'alex',
      dueDate: offsetDateISO(-2),
      dueTime: '12:00 PM',
      storyPoints: 3,
      tags: ['Cleanup', 'Overdue'],
      createdAt: offsetDateISO(-7),
      subtasks: [],
    },
    {
      id: 't-109',
      code: 'TF-109',
      title: 'Marketing Assets Q3 Press Kit',
      description:
        'Export high-DPI product screenshots, dark/light hero cards, and vector brand lockups for launch partners.',
      status: 'in_review',
      priority: 'low',
      projectId: 'marketing-q3',
      assigneeId: 'david',
      dueDate: offsetDateISO(2),
      storyPoints: 2,
      tags: ['Assets', 'Brand'],
      createdAt: offsetDateISO(-2),
      subtasks: [
        { id: 'st-17', title: 'Upload 3 dashboard hero renders', completed: true },
      ],
    },
    {
      id: 't-110',
      code: 'TF-110',
      title: 'Figma Component Library Sync',
      description:
        'Align card elevation shadows, 8px control radius, and Plus Jakarta Sans heading weights with production CSS.',
      status: 'todo',
      priority: 'medium',
      projectId: 'design-system',
      assigneeId: 'alex',
      dueDate: offsetDateISO(0),
      dueTime: '7:00 PM',
      storyPoints: 3,
      tags: ['Figma', 'Tokens'],
      createdAt: offsetDateISO(-1),
      subtasks: [],
    },
    {
      id: 't-111',
      code: 'TF-111',
      title: 'Stripe Webhook Handler',
      description:
        'Verify webhook signatures and update workspace Pro subscription seats in real time.',
      status: 'completed',
      priority: 'high',
      projectId: 'mobile-app',
      assigneeId: 'sarah',
      dueDate: offsetDateISO(-1),
      storyPoints: 5,
      tags: ['Billing', 'API'],
      createdAt: offsetDateISO(-6),
      completedAt: offsetDateISO(0),
      subtasks: [
        { id: 'st-18', title: 'Add idempotency key store', completed: true },
        { id: 'st-19', title: 'Test invoice.paid replay', completed: true },
      ],
    },
    {
      id: 't-112',
      code: 'TF-112',
      title: 'Finalize Design Tokens',
      description:
        'Lock Kinetic Clarity primary indigo (#4F46E5), vivid violet (#7C3AED), and emerald (#10B981) palette for Sprint 15.',
      status: 'completed',
      priority: 'medium',
      projectId: 'design-system',
      assigneeId: 'alex',
      dueDate: offsetDateISO(-2),
      storyPoints: 5,
      tags: ['Tokens'],
      isMilestone: true,
      createdAt: offsetDateISO(-8),
      completedAt: offsetDateISO(-1),
      subtasks: [
        { id: 'st-20', title: 'Approve color contrast matrix', completed: true },
      ],
    },
    {
      id: 't-113',
      code: 'TF-113',
      title: 'Sprint 14 Retrospective & Auto-Archive',
      description:
        'Generate automated Sprint 14 velocity summary and archive closed backlog epics.',
      status: 'completed',
      priority: 'low',
      projectId: 'product-discovery',
      assigneeId: 'elena',
      dueDate: offsetDateISO(-3),
      storyPoints: 2,
      tags: ['Automation', 'Sprint'],
      createdAt: offsetDateISO(-9),
      completedAt: offsetDateISO(-1),
      subtasks: [],
    },
    {
      id: 't-114',
      code: 'TF-114',
      title: 'Onboarding Checklist Micro-Animations',
      description:
        'Add subtle SVG stroke check animations and tactile card hover lift to first-run workspace setup.',
      status: 'completed',
      priority: 'medium',
      projectId: 'design-system',
      assigneeId: 'david',
      dueDate: offsetDateISO(-2),
      storyPoints: 4,
      tags: ['Motion', 'UI'],
      createdAt: offsetDateISO(-7),
      completedAt: offsetDateISO(-2),
      subtasks: [],
    },
  ];
}

export const SEED_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    actorName: 'Sarah K.',
    action: 'marked',
    targetTitle: 'Stripe webhook handler',
    meta: '12m ago • API Integrations',
    dotColor: 'tertiary',
    timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: 'act-2',
    actorName: 'David L.',
    action: 'added 3 attachments to',
    targetTitle: 'Marketing Assets Q3',
    meta: '1h ago • Assets',
    dotColor: 'secondary',
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'act-3',
    actorName: 'Alex Morgan',
    action: 'assigned',
    targetTitle: 'Figma component library sync',
    meta: '2h ago • Design Tokens',
    dotColor: 'primary',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'act-4',
    actorName: 'System Bot',
    action: 'auto-archived',
    targetTitle: 'Sprint 14 report',
    meta: 'Yesterday • Automation',
    dotColor: 'outline',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Design System v2.4 Token Audit due today',
    description: 'Due at 5:00 PM • Assigned to Alex M.',
    time: '10m ago',
    read: false,
    taskId: 't-101',
  },
  {
    id: 'notif-2',
    title: 'Sarah K. completed Stripe Webhook Handler',
    description: 'Mobile App v2 • +5 story points toward Sprint 15',
    time: '12m ago',
    read: false,
    taskId: 't-111',
  },
  {
    id: 'notif-3',
    title: '2 overdue blockers need attention',
    description: 'Client Escalation SLA Webhook Retry & Legacy Banner Deprecation',
    time: '1h ago',
    read: false,
    taskId: 't-106',
  },
];

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  workspaceName: 'Linear Space',
  sprintName: 'Sprint 15',
  sprintDay: 4,
  sprintTotalDays: 10,
  sprintGoalTitle: 'Sprint Goal: Core Launch',
  sprintTargetPoints: 55,
  userName: 'Alex Morgan',
  userEmail: 'alex.morgan@taskflow.io',
  userRole: 'Lead Product Manager',
};

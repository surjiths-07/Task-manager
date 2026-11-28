import { prisma } from '../config/prisma.js';

function startOfTodayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function getDashboardStats(userId: string) {
  const today = startOfTodayUTC();
  const [tasks, preferences] = await Promise.all([
    prisma.task.findMany({
      where: { userId },
      include: {
        project: { select: { id: true, name: true, color: true } },
      },
      orderBy: { dueDate: 'asc' },
    }),
    prisma.userPreference.findUnique({ where: { userId } }),
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const inReviewTasks = tasks.filter((t) => t.status === 'in_review').length;
  const todoTasks = tasks.filter((t) => t.status === 'todo').length;
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.dueDate.getTime() < today.getTime()
  ).length;

  const completionPercentage =
    totalTasks > 0 ? Number(((completedTasks / totalTasks) * 100).toFixed(1)) : 0;

  const openTasks = tasks.filter((t) => t.status !== 'completed');
  const priorityDistribution = {
    high: openTasks.filter((t) => t.priority === 'high').length,
    medium: openTasks.filter((t) => t.priority === 'medium').length,
    low: openTasks.filter((t) => t.priority === 'low').length,
    totalOpen: openTasks.length,
  };

  const upcomingDeadlines = openTasks.slice(0, 8);

  const completedPoints = tasks
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + t.storyPoints, 0);
  const targetPoints = preferences?.sprintTargetPoints ?? 55;
  const sprintCompletionPercentage = Math.min(
    100,
    Math.round((completedPoints / Math.max(1, targetPoints)) * 100)
  );

  // Build real 7-day productivity series ending today (Mon..Sun or rolling 7 days)
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyProductivity = Array.from({ length: 7 }, (_, offset) => {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - (6 - offset));
    const dayISO = d.toISOString().slice(0, 10);

    const closedOnDay = tasks.filter(
      (t) => t.completedAt && t.completedAt.toISOString().slice(0, 10) === dayISO
    ).length;
    const dueOnDay = tasks.filter(
      (t) => t.dueDate.toISOString().slice(0, 10) === dayISO
    ).length;

    return {
      date: dayISO,
      label: offset === 6 ? 'Today' : dayNames[d.getUTCDay()],
      completed: closedOnDay,
      target: Math.max(dueOnDay, closedOnDay),
      isToday: offset === 6,
    };
  });

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    inReviewTasks,
    todoTasks,
    overdueTasks,
    completionPercentage,
    priorityDistribution,
    sprintProgress: {
      completedPoints,
      targetPoints,
      percentage: sprintCompletionPercentage,
    },
    weeklyProductivity,
    upcomingDeadlines,
  };
}

import { prisma } from '../config/prisma.js';

export interface RecordActivityInput {
  userId: string;
  taskId?: string | null;
  actorName: string;
  action: string;
  targetTitle: string;
  meta: string;
  dotColor?: 'primary' | 'secondary' | 'tertiary' | 'outline';
}

export async function recordActivity(input: RecordActivityInput) {
  return prisma.activityHistory.create({
    data: {
      userId: input.userId,
      taskId: input.taskId ?? null,
      actorName: input.actorName,
      action: input.action,
      targetTitle: input.targetTitle,
      meta: input.meta,
      dotColor: input.dotColor ?? 'primary',
    },
  });
}

export async function listUserActivity(userId: string, limit = 25) {
  return prisma.activityHistory.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

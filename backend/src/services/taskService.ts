import { Prisma, TaskStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import {
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
} from '../validators/taskValidators.js';
import { recordActivity } from './activityService.js';

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'TF'
  );
}

async function generateNextTaskCode(userId: string): Promise<string> {
  const count = await prisma.task.count({ where: { userId } });
  return `TF-${101 + count}`;
}

export async function listTasks(userId: string, query: ListTasksQuery) {
  const where: Prisma.TaskWhereInput = { userId };

  if (query.status) where.status = query.status;
  if (query.priority) where.priority = query.priority;
  if (query.projectId) where.projectId = query.projectId;
  if (query.dueDate) where.dueDate = new Date(`${query.dueDate}T00:00:00.000Z`);
  if (typeof query.isMilestone === 'boolean') where.isMilestone = query.isMilestone;

  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
      { code: { contains: query.search, mode: 'insensitive' } },
      { tags: { has: query.search } },
    ];
  }

  const orderBy: Prisma.TaskOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: [orderBy, { createdAt: 'desc' }],
      skip,
      take: query.limit,
      include: {
        subtasks: {
          orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
        },
        project: {
          select: { id: true, name: true, color: true },
        },
      },
    }),
    prisma.task.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getTaskById(userId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    include: {
      subtasks: {
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      },
      project: {
        select: { id: true, name: true, color: true },
      },
    },
  });
  if (!task) {
    throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  }
  return task;
}

export async function createTask(
  userId: string,
  actorName: string,
  input: CreateTaskInput
) {
  const project = await prisma.project.findFirst({
    where: { id: input.projectId, userId },
  });
  if (!project) {
    throw new AppError(404, 'Target project not found for your account', 'PROJECT_NOT_FOUND');
  }

  const code = await generateNextTaskCode(userId);
  const assigneeName = input.assigneeName ?? actorName;
  const assigneeInitials = input.assigneeInitials ?? getInitials(assigneeName);

  const task = await prisma.task.create({
    data: {
      userId,
      projectId: project.id,
      code,
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      assigneeId: input.assigneeId ?? userId,
      assigneeName,
      assigneeInitials,
      assigneeColor: input.assigneeColor ?? '#4f46e5',
      startDate: input.startDate ? new Date(`${input.startDate}T00:00:00.000Z`) : null,
      dueDate: new Date(`${input.dueDate}T00:00:00.000Z`),
      dueTime: input.dueTime ?? null,
      storyPoints: input.storyPoints,
      tags: input.tags,
      isMilestone: input.isMilestone,
      completedAt: input.status === 'completed' ? new Date() : null,
    },
    include: {
      subtasks: true,
      project: { select: { id: true, name: true, color: true } },
    },
  });

  await recordActivity({
    userId,
    taskId: task.id,
    actorName,
    action: 'created',
    targetTitle: task.title,
    meta: project.name,
    dotColor: 'primary',
  });

  return task;
}

export async function updateTask(
  userId: string,
  actorName: string,
  taskId: string,
  input: UpdateTaskInput
) {
  const existing = await prisma.task.findFirst({
    where: { id: taskId, userId },
    include: { project: true },
  });
  if (!existing) {
    throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  }

  let projectName = existing.project.name;
  if (input.projectId && input.projectId !== existing.projectId) {
    const newProj = await prisma.project.findFirst({
      where: { id: input.projectId, userId },
    });
    if (!newProj) {
      throw new AppError(404, 'Target project not found', 'PROJECT_NOT_FOUND');
    }
    projectName = newProj.name;
  }

  const nextStatus = input.status ?? existing.status;
  const completedAt =
    nextStatus === 'completed'
      ? existing.completedAt ?? new Date()
      : null;

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.projectId !== undefined ? { projectId: input.projectId } : {}),
      ...(input.assigneeId !== undefined ? { assigneeId: input.assigneeId } : {}),
      ...(input.assigneeName !== undefined
        ? {
            assigneeName: input.assigneeName,
            assigneeInitials: input.assigneeInitials ?? getInitials(input.assigneeName),
          }
        : {}),
      ...(input.assigneeColor !== undefined ? { assigneeColor: input.assigneeColor } : {}),
      ...(input.startDate !== undefined
        ? { startDate: input.startDate ? new Date(`${input.startDate}T00:00:00.000Z`) : null }
        : {}),
      ...(input.dueDate !== undefined
        ? { dueDate: new Date(`${input.dueDate}T00:00:00.000Z`) }
        : {}),
      ...(input.dueTime !== undefined ? { dueTime: input.dueTime } : {}),
      ...(input.storyPoints !== undefined ? { storyPoints: input.storyPoints } : {}),
      ...(input.tags !== undefined ? { tags: input.tags } : {}),
      ...(input.isMilestone !== undefined ? { isMilestone: input.isMilestone } : {}),
      completedAt,
    },
    include: {
      subtasks: { orderBy: [{ position: 'asc' }, { createdAt: 'asc' }] },
      project: { select: { id: true, name: true, color: true } },
    },
  });

  const action =
    input.status && input.status !== existing.status
      ? input.status === 'completed'
        ? 'completed'
        : `moved to ${input.status.replace('_', ' ')}`
      : 'updated';

  await recordActivity({
    userId,
    taskId: updated.id,
    actorName,
    action,
    targetTitle: updated.title,
    meta: projectName,
    dotColor: nextStatus === 'completed' ? 'tertiary' : 'secondary',
  });

  return updated;
}

export async function updateTaskStatus(
  userId: string,
  actorName: string,
  taskId: string,
  status: TaskStatus
) {
  return updateTask(userId, actorName, taskId, { status });
}

export async function deleteTask(userId: string, actorName: string, taskId: string) {
  const existing = await prisma.task.findFirst({
    where: { id: taskId, userId },
    include: { project: true },
  });
  if (!existing) {
    throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
  }

  await prisma.task.delete({
    where: { id: taskId },
  });

  await recordActivity({
    userId,
    taskId: null,
    actorName,
    action: 'deleted',
    targetTitle: existing.title,
    meta: existing.project.name,
    dotColor: 'outline',
  });

  return { deletedId: taskId };
}

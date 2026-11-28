import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';

export async function listSubtasks(userId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true },
  });
  if (!task) {
    throw new AppError(404, 'Parent task not found', 'TASK_NOT_FOUND');
  }

  return prisma.subtask.findMany({
    where: { taskId, userId },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
  });
}

export async function createSubtask(userId: string, taskId: string, title: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true },
  });
  if (!task) {
    throw new AppError(404, 'Parent task not found', 'TASK_NOT_FOUND');
  }

  const count = await prisma.subtask.count({ where: { taskId, userId } });

  return prisma.subtask.create({
    data: {
      taskId,
      userId,
      title,
      position: count,
    },
  });
}

export async function updateSubtask(
  userId: string,
  subtaskId: string,
  patch: { title?: string; completed?: boolean; position?: number }
) {
  const existing = await prisma.subtask.findFirst({
    where: { id: subtaskId, userId },
  });
  if (!existing) {
    throw new AppError(404, 'Subtask not found', 'SUBTASK_NOT_FOUND');
  }

  return prisma.subtask.update({
    where: { id: subtaskId },
    data: patch,
  });
}

export async function deleteSubtask(userId: string, subtaskId: string) {
  const existing = await prisma.subtask.findFirst({
    where: { id: subtaskId, userId },
  });
  if (!existing) {
    throw new AppError(404, 'Subtask not found', 'SUBTASK_NOT_FOUND');
  }

  await prisma.subtask.delete({ where: { id: subtaskId } });
  return { deletedId: subtaskId };
}

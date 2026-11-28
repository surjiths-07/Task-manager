import { prisma } from '../config/prisma.js';
import { recordActivity } from './activityService.js';

export async function getPreferences(userId: string) {
  return prisma.userPreference.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export async function updatePreferences(
  userId: string,
  patch: {
    workspaceName?: string;
    sprintName?: string;
    sprintDay?: number;
    sprintTotalDays?: number;
    sprintGoalTitle?: string;
    sprintTargetPoints?: number;
  }
) {
  return prisma.userPreference.upsert({
    where: { userId },
    update: patch,
    create: { userId, ...patch },
  });
}

export async function importLocalWorkspaceData(
  userId: string,
  actorName: string,
  payload: {
    projects: {
      legacyId: string;
      name: string;
      color: string;
      description: string;
      squad: string;
    }[];
    tasks: {
      title: string;
      description: string;
      status: 'todo' | 'in_progress' | 'in_review' | 'completed';
      priority: 'high' | 'medium' | 'low';
      legacyProjectId?: string;
      dueDate: string;
      dueTime?: string | null;
      storyPoints: number;
      tags: string[];
      isMilestone: boolean;
      subtasks: { title: string; completed: boolean }[];
    }[];
  }
) {
  return prisma.$transaction(async (tx) => {
    const existingProjects = await tx.project.findMany({ where: { userId } });
    const legacyToRealProject = new Map<string, string>();

    for (const lp of payload.projects) {
      const match = existingProjects.find(
        (ep) => ep.name.toLowerCase() === lp.name.toLowerCase()
      );
      if (match) {
        legacyToRealProject.set(lp.legacyId, match.id);
      } else {
        const created = await tx.project.create({
          data: {
            userId,
            name: lp.name,
            color: lp.color,
            description: lp.description,
            squad: lp.squad,
          },
        });
        legacyToRealProject.set(lp.legacyId, created.id);
        existingProjects.push(created);
      }
    }

    let fallbackProject = existingProjects[0];
    if (!fallbackProject) {
      fallbackProject = await tx.project.create({
        data: {
          userId,
          name: 'Imported Tasks',
          color: '#4f46e5',
          description: 'Migrated from browser localStorage',
          squad: 'Product',
        },
      });
    }

    const baseCount = await tx.task.count({ where: { userId } });
    let importedTasks = 0;

    for (let i = 0; i < payload.tasks.length; i++) {
      const lt = payload.tasks[i];
      const projectId =
        (lt.legacyProjectId && legacyToRealProject.get(lt.legacyProjectId)) ||
        fallbackProject.id;

      const createdTask = await tx.task.create({
        data: {
          userId,
          projectId,
          code: `TF-${101 + baseCount + i}`,
          title: lt.title,
          description: lt.description,
          status: lt.status,
          priority: lt.priority,
          assigneeId: userId,
          assigneeName: actorName,
          assigneeInitials:
            actorName
              .split(/\s+/)
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase() || 'TF',
          dueDate: new Date(`${lt.dueDate}T00:00:00.000Z`),
          dueTime: lt.dueTime ?? null,
          storyPoints: lt.storyPoints,
          tags: lt.tags,
          isMilestone: lt.isMilestone,
          completedAt: lt.status === 'completed' ? new Date() : null,
        },
      });

      if (lt.subtasks.length > 0) {
        await tx.subtask.createMany({
          data: lt.subtasks.map((st, idx) => ({
            taskId: createdTask.id,
            userId,
            title: st.title,
            completed: st.completed,
            position: idx,
          })),
        });
      }

      importedTasks++;
    }

    if (importedTasks > 0) {
      await recordActivity({
        userId,
        actorName,
        action: 'imported',
        targetTitle: `${importedTasks} local task(s)`,
        meta: 'Browser migration',
        dotColor: 'primary',
      });
    }

    return { importedTasks };
  });
}

import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { CreateProjectInput, UpdateProjectInput } from '../validators/projectValidators.js';
import { recordActivity } from './activityService.js';

export async function listProjects(userId: string) {
  return prisma.project.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });
}

export async function getProjectById(userId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });
  if (!project) {
    throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
  }
  return project;
}

export async function createProject(
  userId: string,
  actorName: string,
  input: CreateProjectInput
) {
  const project = await prisma.project.create({
    data: {
      userId,
      name: input.name,
      color: input.color,
      description: input.description,
      squad: input.squad,
    },
  });

  await recordActivity({
    userId,
    actorName,
    action: 'created project',
    targetTitle: project.name,
    meta: `${project.squad} • Workspace`,
    dotColor: 'secondary',
  });

  return project;
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: UpdateProjectInput
) {
  const existing = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });
  if (!existing) {
    throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
  }

  return prisma.project.update({
    where: { id: projectId },
    data: input,
  });
}

export async function deleteProject(userId: string, actorName: string, projectId: string) {
  const existing = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });
  if (!existing) {
    throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
  }

  await prisma.project.delete({
    where: { id: projectId },
  });

  await recordActivity({
    userId,
    actorName,
    action: 'deleted project',
    targetTitle: existing.name,
    meta: 'Workspace',
    dotColor: 'outline',
  });

  return { deletedId: projectId };
}

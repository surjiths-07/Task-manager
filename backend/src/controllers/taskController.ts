import { Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import { ensureUserProvisioned } from '../services/profileService.js';
import * as taskService from '../services/taskService.js';
import { ListTasksQuery } from '../validators/taskValidators.js';
import { assertUuid, getAuthUser } from './authController.js';

export async function getTasks(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await ensureUserProvisioned(user);
  const query = ((req as Request & { validatedQuery?: ListTasksQuery }).validatedQuery ??
    req.query) as ListTasksQuery;
  const result = await taskService.listTasks(user.id, query);
  sendSuccess(res, result.items, 200, result.pagination);
}

export async function getTask(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const id = assertUuid(String(req.params.id), 'task id');
  const task = await taskService.getTaskById(user.id, id);
  sendSuccess(res, task);
}

export async function createTask(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const profile = await ensureUserProvisioned(user);
  const task = await taskService.createTask(user.id, profile.fullName, req.body);
  sendSuccess(res, task, 201);
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const profile = await ensureUserProvisioned(user);
  const id = assertUuid(String(req.params.id), 'task id');
  const task = await taskService.updateTask(user.id, profile.fullName, id, req.body);
  sendSuccess(res, task);
}

export async function patchTaskStatus(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const profile = await ensureUserProvisioned(user);
  const id = assertUuid(String(req.params.id), 'task id');
  const task = await taskService.updateTaskStatus(
    user.id,
    profile.fullName,
    id,
    req.body.status
  );
  sendSuccess(res, task);
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const profile = await ensureUserProvisioned(user);
  const id = assertUuid(String(req.params.id), 'task id');
  const result = await taskService.deleteTask(user.id, profile.fullName, id);
  sendSuccess(res, result);
}

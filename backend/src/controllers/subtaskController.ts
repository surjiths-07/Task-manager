import { Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import * as subtaskService from '../services/subtaskService.js';
import { assertUuid, getAuthUser } from './authController.js';

export async function getSubtasks(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const taskId = assertUuid(String(req.params.taskId), 'taskId');
  const subtasks = await subtaskService.listSubtasks(user.id, taskId);
  sendSuccess(res, subtasks);
}

export async function createSubtask(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const taskId = assertUuid(String(req.params.taskId), 'taskId');
  const subtask = await subtaskService.createSubtask(user.id, taskId, req.body.title);
  sendSuccess(res, subtask, 201);
}

export async function updateSubtask(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const id = assertUuid(String(req.params.id), 'subtask id');
  const subtask = await subtaskService.updateSubtask(user.id, id, req.body);
  sendSuccess(res, subtask);
}

export async function deleteSubtask(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const id = assertUuid(String(req.params.id), 'subtask id');
  const result = await subtaskService.deleteSubtask(user.id, id);
  sendSuccess(res, result);
}

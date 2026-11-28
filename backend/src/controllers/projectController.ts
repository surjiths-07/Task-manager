import { Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import { ensureUserProvisioned } from '../services/profileService.js';
import * as projectService from '../services/projectService.js';
import { assertUuid, getAuthUser } from './authController.js';

export async function getProjects(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await ensureUserProvisioned(user);
  const projects = await projectService.listProjects(user.id);
  sendSuccess(res, projects);
}

export async function getProject(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const id = assertUuid(String(req.params.id), 'project id');
  const project = await projectService.getProjectById(user.id, id);
  sendSuccess(res, project);
}

export async function createProject(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const profile = await ensureUserProvisioned(user);
  const project = await projectService.createProject(user.id, profile.fullName, req.body);
  sendSuccess(res, project, 201);
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const id = assertUuid(String(req.params.id), 'project id');
  const project = await projectService.updateProject(user.id, id, req.body);
  sendSuccess(res, project);
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const profile = await ensureUserProvisioned(user);
  const id = assertUuid(String(req.params.id), 'project id');
  const result = await projectService.deleteProject(user.id, profile.fullName, id);
  sendSuccess(res, result);
}

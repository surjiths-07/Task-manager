import { Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import { ensureUserProvisioned } from '../services/profileService.js';
import * as settingsService from '../services/settingsService.js';
import { getAuthUser } from './authController.js';

export async function getSettings(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await ensureUserProvisioned(user);
  const prefs = await settingsService.getPreferences(user.id);
  sendSuccess(res, prefs);
}

export async function updateSettings(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await ensureUserProvisioned(user);
  const prefs = await settingsService.updatePreferences(user.id, req.body);
  sendSuccess(res, prefs);
}

export async function migrateLocalData(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const profile = await ensureUserProvisioned(user);
  const result = await settingsService.importLocalWorkspaceData(
    user.id,
    profile.fullName,
    req.body
  );
  sendSuccess(res, result, 201);
}

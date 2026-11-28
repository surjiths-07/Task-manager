import { Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import { ensureUserProvisioned } from '../services/profileService.js';
import { getDashboardStats } from '../services/dashboardService.js';
import { listUserActivity } from '../services/activityService.js';
import { getAuthUser } from './authController.js';

export async function fetchDashboardStats(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await ensureUserProvisioned(user);
  const stats = await getDashboardStats(user.id);
  sendSuccess(res, stats);
}

export async function fetchActivity(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await ensureUserProvisioned(user);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const activity = await listUserActivity(user.id, limit);
  sendSuccess(res, activity);
}

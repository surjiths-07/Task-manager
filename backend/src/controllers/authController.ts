import { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ensureUserProvisioned, updateUserProfile } from '../services/profileService.js';

export function getAuthUser(req: Request) {
  if (!req.user) {
    throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
  }
  return req.user;
}

export function assertUuid(value: string, label = 'id'): string {
  const parsed = z.string().uuid().safeParse(value);
  if (!parsed.success) {
    throw new AppError(400, `Invalid ${label} format (expected UUID)`, 'INVALID_ID');
  }
  return parsed.data;
}

export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  const authUser = getAuthUser(req);
  const profile = await ensureUserProvisioned(authUser);
  sendSuccess(res, profile);
}

export async function updateCurrentUser(req: Request, res: Response): Promise<void> {
  const authUser = getAuthUser(req);
  await ensureUserProvisioned(authUser);
  const updated = await updateUserProfile(authUser.id, req.body);
  sendSuccess(res, updated);
}

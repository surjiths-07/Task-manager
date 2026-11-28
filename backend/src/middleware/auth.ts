import { NextFunction, Request, Response } from 'express';
import { getSupabaseAuthClient } from '../config/supabase.js';
import { AppError } from '../utils/AppError.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      accessToken?: string;
    }
  }
}

export type TokenVerifier = (token: string) => Promise<AuthenticatedUser>;

async function verifyWithSupabase(token: string): Promise<AuthenticatedUser> {
  const supabase = getSupabaseAuthClient();
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    throw new AppError(401, 'Invalid or expired access token', 'UNAUTHORIZED');
  }

  const user = data.user;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const email = user.email ?? '';
  const fullName =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    email.split('@')[0] ||
    'TaskFlow User';
  const avatarUrl = typeof meta.avatar_url === 'string' ? meta.avatar_url : undefined;

  return {
    id: user.id,
    email,
    fullName,
    avatarUrl,
  };
}

let customVerifier: TokenVerifier | null = null;

export function setTokenVerifierForTesting(verifier: TokenVerifier | null): void {
  customVerifier = verifier;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Authorization header missing or malformed', 'UNAUTHORIZED');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError(401, 'Access token is required', 'UNAUTHORIZED');
    }

    const verifier = customVerifier ?? verifyWithSupabase;
    const verifiedUser = await verifier(token);

    req.user = verifiedUser;
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}

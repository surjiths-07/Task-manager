import { prisma } from '../config/prisma.js';
import { AuthenticatedUser } from '../middleware/auth.js';

export async function ensureUserProvisioned(authUser: AuthenticatedUser) {
  const existing = await prisma.userProfile.findUnique({
    where: { id: authUser.id },
    include: { preferences: true },
  });

  if (existing) {
    if (!existing.preferences) {
      const prefs = await prisma.userPreference.create({
        data: { userId: existing.id },
      });
      return { ...existing, preferences: prefs };
    }
    return existing;
  }

  return prisma.$transaction(async (tx) => {
    const profile = await tx.userProfile.create({
      data: {
        id: authUser.id,
        email: authUser.email,
        fullName: authUser.fullName,
        avatarUrl: authUser.avatarUrl ?? null,
      },
    });

    const preferences = await tx.userPreference.create({
      data: { userId: authUser.id },
    });

    // Create a clean default project so new users can immediately create tasks
    await tx.project.create({
      data: {
        userId: authUser.id,
        name: 'General',
        color: '#4f46e5',
        description: 'Default workspace project for personal and sprint tasks.',
        squad: 'Product',
      },
    });

    return { ...profile, preferences };
  });
}

export async function updateUserProfile(
  userId: string,
  patch: { fullName?: string; role?: string; avatarUrl?: string | null }
) {
  return prisma.userProfile.update({
    where: { id: userId },
    data: patch,
    include: { preferences: true },
  });
}

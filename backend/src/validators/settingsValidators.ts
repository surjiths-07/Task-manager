import { z } from 'zod';

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(1).max(120).optional(),
  role: z.string().trim().min(1).max(120).optional(),
  avatarUrl: z.string().url().nullable().optional(),
});

export const updatePreferencesSchema = z.object({
  workspaceName: z.string().trim().min(1).max(120).optional(),
  sprintName: z.string().trim().min(1).max(120).optional(),
  sprintDay: z.coerce.number().int().min(1).max(60).optional(),
  sprintTotalDays: z.coerce.number().int().min(1).max(60).optional(),
  sprintGoalTitle: z.string().trim().min(1).max(160).optional(),
  sprintTargetPoints: z.coerce.number().int().min(1).max(1000).optional(),
});

export const localMigrationSchema = z.object({
  projects: z
    .array(
      z.object({
        legacyId: z.string().min(1),
        name: z.string().trim().min(1).max(120),
        color: z.string().trim().default('#4f46e5'),
        description: z.string().default(''),
        squad: z.string().default('Product'),
      })
    )
    .default([]),
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(240),
        description: z.string().default(''),
        status: z.enum(['todo', 'in_progress', 'in_review', 'completed']).default('todo'),
        priority: z.enum(['high', 'medium', 'low']).default('medium'),
        legacyProjectId: z.string().optional(),
        dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        dueTime: z.string().nullable().optional(),
        storyPoints: z.number().int().min(0).max(100).default(3),
        tags: z.array(z.string()).default([]),
        isMilestone: z.boolean().default(false),
        subtasks: z
          .array(
            z.object({
              title: z.string().trim().min(1).max(240),
              completed: z.boolean().default(false),
            })
          )
          .default([]),
      })
    )
    .default([]),
});

import { z } from 'zod';

export const createSubtaskSchema = z.object({
  title: z.string().trim().min(1, 'Subtask title is required').max(240),
});

export const updateSubtaskSchema = z
  .object({
    title: z.string().trim().min(1).max(240).optional(),
    completed: z.boolean().optional(),
    position: z.number().int().min(0).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, 'At least one field must be provided');

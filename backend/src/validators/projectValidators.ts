import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'Project name is required').max(120),
  color: z.string().trim().min(3).max(32).default('#4f46e5'),
  description: z.string().trim().max(1000).default(''),
  squad: z.string().trim().min(1).max(80).default('Product'),
});

export const updateProjectSchema = createProjectSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided'
);

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const taskStatusEnum = z.enum(['todo', 'in_progress', 'in_review', 'completed']);
export const taskPriorityEnum = z.enum(['high', 'medium', 'low']);

export const listTasksQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: taskStatusEnum.optional(),
  priority: taskPriorityEnum.optional(),
  projectId: z.string().uuid().optional(),
  dueDate: z.string().regex(isoDateRegex).optional(),
  isMilestone: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  sortBy: z.enum(['dueDate', 'createdAt', 'priority', 'updatedAt']).default('dueDate'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(240),
  description: z.string().trim().max(4000).default(''),
  status: taskStatusEnum.default('todo'),
  priority: taskPriorityEnum.default('medium'),
  projectId: z.string().uuid('Valid projectId is required'),
  assigneeId: z.string().trim().min(1).max(80).optional(),
  assigneeName: z.string().trim().min(1).max(120).optional(),
  assigneeInitials: z.string().trim().min(1).max(4).optional(),
  assigneeColor: z.string().trim().max(32).optional(),
  startDate: z.string().regex(isoDateRegex).nullable().optional(),
  dueDate: z.string().regex(isoDateRegex, 'dueDate must be YYYY-MM-DD'),
  dueTime: z.string().trim().max(32).nullable().optional(),
  storyPoints: z.coerce.number().int().min(0).max(100).default(3),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  isMilestone: z.boolean().default(false),
});

export const updateTaskSchema = createTaskSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided to update'
);

export const updateTaskStatusSchema = z.object({
  status: taskStatusEnum,
});

export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

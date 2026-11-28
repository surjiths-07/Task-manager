import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as authController from '../controllers/authController.js';
import * as taskController from '../controllers/taskController.js';
import * as projectController from '../controllers/projectController.js';
import * as subtaskController from '../controllers/subtaskController.js';
import * as dashboardController from '../controllers/dashboardController.js';
import * as settingsController from '../controllers/settingsController.js';
import {
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '../validators/taskValidators.js';
import {
  createProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidators.js';
import {
  createSubtaskSchema,
  updateSubtaskSchema,
} from '../validators/subtaskValidators.js';
import {
  localMigrationSchema,
  updatePreferencesSchema,
  updateProfileSchema,
} from '../validators/settingsValidators.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'taskflow-backend',
    supabaseConfigured: Boolean(
      process.env.SUPABASE_URL &&
        (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
    ),
    databaseConfigured: Boolean(process.env.DATABASE_URL),
  });
});

// All API routes below require verified Supabase JWT
router.use(requireAuth);

// Auth & Profile
router.get('/auth/me', asyncHandler(authController.getCurrentUser));
router.put(
  '/auth/me',
  validateBody(updateProfileSchema),
  asyncHandler(authController.updateCurrentUser)
);

// Tasks CRUD
router.get(
  '/tasks',
  validateQuery(listTasksQuerySchema),
  asyncHandler(taskController.getTasks)
);
router.post(
  '/tasks',
  validateBody(createTaskSchema),
  asyncHandler(taskController.createTask)
);
router.get('/tasks/:id', asyncHandler(taskController.getTask));
router.put(
  '/tasks/:id',
  validateBody(updateTaskSchema),
  asyncHandler(taskController.updateTask)
);
router.patch(
  '/tasks/:id/status',
  validateBody(updateTaskStatusSchema),
  asyncHandler(taskController.patchTaskStatus)
);
router.delete('/tasks/:id', asyncHandler(taskController.deleteTask));

// Projects CRUD
router.get('/projects', asyncHandler(projectController.getProjects));
router.post(
  '/projects',
  validateBody(createProjectSchema),
  asyncHandler(projectController.createProject)
);
router.get('/projects/:id', asyncHandler(projectController.getProject));
router.put(
  '/projects/:id',
  validateBody(updateProjectSchema),
  asyncHandler(projectController.updateProject)
);
router.delete('/projects/:id', asyncHandler(projectController.deleteProject));

// Subtasks CRUD
router.get('/tasks/:taskId/subtasks', asyncHandler(subtaskController.getSubtasks));
router.post(
  '/tasks/:taskId/subtasks',
  validateBody(createSubtaskSchema),
  asyncHandler(subtaskController.createSubtask)
);
router.put(
  '/subtasks/:id',
  validateBody(updateSubtaskSchema),
  asyncHandler(subtaskController.updateSubtask)
);
router.delete('/subtasks/:id', asyncHandler(subtaskController.deleteSubtask));

// Dashboard & Activity
router.get('/dashboard/stats', asyncHandler(dashboardController.fetchDashboardStats));
router.get('/activity', asyncHandler(dashboardController.fetchActivity));

// Settings & Explicit One-Time Local Migration
router.get('/settings', asyncHandler(settingsController.getSettings));
router.put(
  '/settings',
  validateBody(updatePreferencesSchema),
  asyncHandler(settingsController.updateSettings)
);
router.post(
  '/migration/import-local',
  validateBody(localMigrationSchema),
  asyncHandler(settingsController.migrateLocalData)
);

export default router;

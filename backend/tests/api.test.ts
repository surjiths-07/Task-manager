import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { setTokenVerifierForTesting } from '../src/middleware/auth.js';
import { AppError } from '../src/utils/AppError.js';
import { prisma } from '../src/config/prisma.js';

async function withServer(run: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to bind test server');
  }
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    await run(baseUrl);
  } finally {
    setTokenVerifierForTesting(null);
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('GET /api/health returns 200 ok', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { success: boolean; status: string };
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
  });
});

test('Protected routes reject requests without Bearer token (401)', async () => {
  await withServer(async (baseUrl) => {
    for (const path of ['/api/tasks', '/api/projects', '/api/dashboard/stats', '/api/auth/me']) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `Expected 401 for ${path}`);
    }
  });
});

test('Protected routes reject invalid tokens (401)', async () => {
  setTokenVerifierForTesting(async () => {
    throw new AppError(401, 'Invalid or expired access token', 'UNAUTHORIZED');
  });

  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(res.status, 401);
    const body = (await res.json()) as { success: boolean; error: { code: string } };
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNAUTHORIZED');
  });
});

test('Invalid UUID task id returns 400 INVALID_ID', async () => {
  setTokenVerifierForTesting(async () => ({
    id: '11111111-1111-4111-8111-111111111111',
    email: 'usera@example.com',
    fullName: 'User A',
  }));

  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/tasks/not-a-uuid`, {
      headers: { Authorization: 'Bearer valid-token-a' },
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'INVALID_ID');
  });
});

test('POST /api/tasks rejects invalid payload via Zod validation (400)', async () => {
  const originalFindUnique = prisma.userProfile.findUnique;
  (prisma.userProfile as unknown as { findUnique: unknown }).findUnique = async () => ({
    id: '11111111-1111-4111-8111-111111111111',
    email: 'usera@example.com',
    fullName: 'User A',
    role: 'Product Member',
    avatarUrl: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    preferences: {
      id: '22222222-2222-4222-8222-222222222222',
      userId: '11111111-1111-4111-8111-111111111111',
      workspaceName: 'Linear Space',
      sprintName: 'Sprint 15',
      sprintDay: 4,
      sprintTotalDays: 10,
      sprintGoalTitle: 'Sprint Goal: Core Launch',
      sprintTargetPoints: 55,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  setTokenVerifierForTesting(async () => ({
    id: '11111111-1111-4111-8111-111111111111',
    email: 'usera@example.com',
    fullName: 'User A',
  }));

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/tasks`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer valid-token-a',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: '',
          dueDate: 'bad-date',
        }),
      });
      assert.equal(res.status, 400);
      const body = (await res.json()) as { error: { code: string } };
      assert.equal(body.error.code, 'VALIDATION_ERROR');
    });
  } finally {
    prisma.userProfile.findUnique = originalFindUnique;
  }
});

test('Ownership isolation: User B cannot read User A task (404)', async () => {
  const originalFindFirst = prisma.task.findFirst;
  const userATaskId = '33333333-3333-4333-8333-333333333333';
  const userAId = '11111111-1111-4111-8111-111111111111';
  const userBId = '99999999-9999-4999-8999-999999999999';

  (prisma.task as unknown as { findFirst: (args: { where: { id: string; userId: string } }) => Promise<unknown> }).findFirst =
    async ({ where }) => {
      if (where.id === userATaskId && where.userId === userAId) {
        return { id: userATaskId, userId: userAId, title: 'Private User A Task', subtasks: [], project: {} };
      }
      return null;
    };

  setTokenVerifierForTesting(async (token) => {
    if (token === 'token-user-b') {
      return { id: userBId, email: 'userb@example.com', fullName: 'User B' };
    }
    return { id: userAId, email: 'usera@example.com', fullName: 'User A' };
  });

  try {
    await withServer(async (baseUrl) => {
      const resA = await fetch(`${baseUrl}/api/tasks/${userATaskId}`, {
        headers: { Authorization: 'Bearer token-user-a' },
      });
      assert.equal(resA.status, 200);

      const resB = await fetch(`${baseUrl}/api/tasks/${userATaskId}`, {
        headers: { Authorization: 'Bearer token-user-b' },
      });
      assert.equal(resB.status, 404);
    });
  } finally {
    prisma.task.findFirst = originalFindFirst;
  }
});

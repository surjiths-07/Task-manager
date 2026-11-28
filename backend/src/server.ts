import { assertRequiredRuntimeEnv, env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { createApp } from './app.js';

async function bootstrap() {
  assertRequiredRuntimeEnv();

  await prisma.$connect();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[TaskFlow API] Listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[TaskFlow API] Failed to start:', err);
  process.exit(1);
});

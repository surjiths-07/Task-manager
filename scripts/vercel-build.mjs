import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backendDir = path.join(rootDir, 'backend');

const prismaEnv = {
  ...process.env,
  DATABASE_URL:
    process.env.DATABASE_URL ||
    'postgresql://placeholder:placeholder@localhost:5432/postgres',
  DIRECT_URL:
    process.env.DIRECT_URL ||
    'postgresql://placeholder:placeholder@localhost:5432/postgres',
};

function run(cmd, cwd, env = process.env) {
  console.log(`\n> [${path.basename(cwd)}] ${cmd}`);
  execSync(cmd, { cwd, env, stdio: 'inherit' });
}

run('npm install --include=dev', backendDir);
run('npx prisma generate', backendDir, prismaEnv);
run('npm run build', backendDir);
run('npm run build', rootDir);

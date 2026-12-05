import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';

const root = process.cwd();
const serverDir = join(root, 'server');
const serverEnv = join(serverDir, '.env');
const serverExample = join(serverDir, '.env.example');

if (!existsSync(serverEnv)) {
  let contents = readFileSync(serverExample, 'utf8');
  contents = contents.replace(
    /^JWT_SECRET=.*$/m,
    `JWT_SECRET=${randomBytes(48).toString('base64url')}`
  );
  writeFileSync(serverEnv, contents, { mode: 0o600 });
  console.log('Created server/.env with a generated local JWT secret.');
} else {
  console.log('Kept existing server/.env.');
}

const clientEnv = join(root, 'client', '.env.local');
if (!existsSync(clientEnv)) {
  writeFileSync(clientEnv, '# Leave VITE_API_URL blank to use the Vite local API proxy.\n');
  console.log('Created client/.env.local (local API proxy enabled).');
} else {
  console.log('Kept existing client/.env.local.');
}

console.log('\nNext: run `npm run db:up`, then `npm run dev`.');

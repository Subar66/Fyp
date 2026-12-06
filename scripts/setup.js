// One-time local setup: creates server/.env from the example with a random JWT secret.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const example = 'server/.env.example';
const target = 'server/.env';

if (existsSync(target)) {
  console.log('server/.env already exists - leaving it unchanged.');
} else {
  copyFileSync(example, target);
  const secret = randomBytes(32).toString('hex');
  writeFileSync(
    target,
    readFileSync(target, 'utf8').replace('change-me-run-npm-run-setup', secret),
  );
  console.log('Created server/.env with a random JWT secret.');
}

console.log(`
Next steps:
  1. Start the database:     npm run db:up      (Docker)  - or use a local PostgreSQL, see README
  2. Create tables + demo:   npm run db:migrate && npm run db:seed
  3. Run everything:         npm run dev
  4. Open the app:           http://localhost:5173   (API: http://localhost:5001/api/health)
`);

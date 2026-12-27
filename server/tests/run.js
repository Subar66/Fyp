// Starts everything the tests need, then runs them with Node's own test runner:  npm test
// The tests use their own database and PHP port, so they never touch the development data.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const server = fileURLToPath(new URL('..', import.meta.url));
const PHP_HOST = '127.0.0.1:8099';
const env = {
  ...process.env,
  NODE_ENV: 'test',
  DATABASE_URL:
    process.env.TEST_DATABASE_URL || 'postgres://rallyrank:rallyrank@localhost:5432/rallyrank_test',
  JWT_SECRET: 'test-only-secret',
  JWT_EXPIRES_IN: '1h',
  PHP_API_URL: `http://${PHP_HOST}`,
};

/** Creates the test database if it is missing, then applies the migrations. */
async function prepareDatabase() {
  const url = new URL(env.DATABASE_URL);
  const name = url.pathname.slice(1);
  if (!/^\w+_test$/.test(name)) throw new Error(`Refusing to run tests on database "${name}"`);

  url.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
  if (rowCount === 0) await admin.query(`CREATE DATABASE ${name}`);
  await admin.end();

  execFileSync('node', ['src/db/migrate.js'], { cwd: server, env, stdio: 'pipe' });
}

/** Starts the PHP API and waits until it answers. */
async function startPhp() {
  const modules = spawnSync('php', ['-m'], { encoding: 'utf8' });
  if (!modules.stdout?.includes('pdo_pgsql')) {
    throw new Error('The tests need PHP with the pdo_pgsql extension (macOS: brew install php)');
  }
  const php = spawn('php', ['-S', PHP_HOST, '-t', 'public', 'public/index.php'], {
    cwd: `${server}/../php-api`,
    env,
    stdio: 'ignore',
  });
  for (let i = 0; i < 50; i += 1) {
    const up = await fetch(`${env.PHP_API_URL}/health`).then(
      (res) => res.ok,
      () => false,
    );
    if (up) return php;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  php.kill();
  throw new Error('The PHP API did not start for the tests');
}

await prepareDatabase();
const php = await startPhp();
const result = spawnSync('node', ['--test', 'tests/*.test.js'], {
  cwd: server,
  env,
  stdio: 'inherit',
});
php.kill();
process.exitCode = result.status ?? 1;

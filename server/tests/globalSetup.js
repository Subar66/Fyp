// Creates the test database if needed, applies the migrations, and starts a PHP API for the tests.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = fileURLToPath(new URL('../..', import.meta.url));

export default async function setup(project) {
  const env = { ...process.env, ...project.config.env };
  const url = new URL(env.DATABASE_URL);
  const name = url.pathname.slice(1);
  if (!/^\w+_test$/.test(name)) throw new Error(`Refusing to run tests on database "${name}"`);

  const adminUrl = new URL(url);
  adminUrl.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: adminUrl.href });
  await admin.connect();
  const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
  if (rowCount === 0) await admin.query(`CREATE DATABASE ${name}`);
  await admin.end();

  execFileSync('node', ['src/db/migrate.js'], { cwd: `${root}/server`, env, stdio: 'pipe' });

  const modules = spawnSync('php', ['-m'], { encoding: 'utf8' });
  if (!modules.stdout?.includes('pdo_pgsql')) {
    throw new Error('The tests need PHP with the pdo_pgsql extension (macOS: brew install php)');
  }
  const { host } = new URL(env.PHP_API_URL);
  const php = spawn('php', ['-S', host, '-t', 'php-api/public', 'php-api/public/index.php'], {
    cwd: root,
    env,
    stdio: 'ignore',
  });
  for (let i = 0; i < 50; i += 1) {
    const up = await fetch(`${env.PHP_API_URL}/health`).then(
      (r) => r.ok,
      () => false,
    );
    if (up) return () => php.kill();
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  php.kill();
  throw new Error('The PHP API did not start for the tests');
}

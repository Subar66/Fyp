import { defineConfig } from 'vitest/config';

// Tests use their own database and PHP port, so they never touch the development data.
const databaseUrl =
  process.env.TEST_DATABASE_URL || 'postgres://rallyrank:rallyrank@localhost:5432/rallyrank_test';

export default defineConfig({
  test: {
    globalSetup: './tests/globalSetup.js',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: databaseUrl,
      JWT_SECRET: 'test-only-secret',
      JWT_EXPIRES_IN: '1h',
      PHP_API_URL: 'http://127.0.0.1:8099',
    },
  },
});

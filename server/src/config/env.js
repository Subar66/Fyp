import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5001,
  databaseUrl:
    process.env.DATABASE_URL || 'postgres://rallyrank:rallyrank@localhost:5432/rallyrank',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  phpApiUrl: process.env.PHP_API_URL || 'http://localhost:8000',
};

if (nodeEnv === 'production' && (!process.env.JWT_SECRET || env.jwtSecret.includes('change-me'))) {
  throw new Error('JWT_SECRET must be set to a strong random value in production.');
}

/**
 * Environment configuration
 */
export const env = {
  // Server
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3001', 10),
  HOST: process.env.HOST || '0.0.0.0',

  // Database
  DATABASE_URL:
    process.env.DATABASE_URL ||
    'postgresql://REDACTED@localhost:5432/ticketing_db',

  // JWT
  JWT_SECRET:
    process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  JWT_EXPIRES_IN: parseInt(process.env.JWT_EXPIRES_IN || '86400', 10), // 24 hours in seconds
  REFRESH_TOKEN_EXPIRES_IN: parseInt(
    process.env.REFRESH_TOKEN_EXPIRES_IN || '604800',
    10
  ), // 7 days in seconds

  // Blockchain
  BLOCKCHAIN_RPC_URL: process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545',
  BACKEND_WALLET_PRIVATE_KEY: process.env.BACKEND_WALLET_PRIVATE_KEY || '',
  EVENT_MANAGEMENT_ADDRESS: process.env.EVENT_MANAGEMENT_ADDRESS || '',
  EVENT_TICKET_ADDRESS: process.env.EVENT_TICKET_ADDRESS || '',
  PRICE_ORACLE_ADDRESS: process.env.PRICE_ORACLE_ADDRESS || '',

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: parseInt(
    process.env.RATE_LIMIT_WINDOW_MS || '60000',
    10
  ),
  RATE_LIMIT_MAX_REQUESTS: parseInt(
    process.env.RATE_LIMIT_MAX_REQUESTS || '100',
    10
  ),

  // MinIO / S3 Storage
  MINIO_ENDPOINT: process.env.MINIO_ENDPOINT || 'localhost',
  MINIO_PORT: parseInt(process.env.MINIO_PORT || '9000', 10),
  MINIO_USE_SSL: process.env.MINIO_USE_SSL === 'true',
  MINIO_ACCESS_KEY: process.env.MINIO_ROOT_USER || 'minioadmin',
  MINIO_SECRET_KEY: process.env.MINIO_ROOT_PASSWORD || 'minioadmin',
  MINIO_BUCKET: process.env.MINIO_BUCKET || 'ticketing-uploads',
  MINIO_PUBLIC_URL: process.env.MINIO_PUBLIC_URL || 'http://localhost:9000',

  // Email (SMTP)
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_USER: process.env.SMTP_USER || 'your-email@gmail.com',
  SMTP_PASS: process.env.SMTP_PASS || 'your-app-password',
  SMTP_FROM:
    process.env.SMTP_FROM || '"Ticketing System" <noreply@ticketing.com>',

  // Frontend URL (for verification links)
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Pinata IPFS
  PINATA_JWT: process.env.PINATA_JWT || '',
  PINATA_API_URL:
    process.env.PINATA_API_URL || 'https://api.pinata.cloud',
  PINATA_GATEWAY_URL:
    process.env.PINATA_GATEWAY_URL || 'https://gateway.pinata.cloud/ipfs',

  // Feature flags
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
} as const;

export type Env = typeof env;

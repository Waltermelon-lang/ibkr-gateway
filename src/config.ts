import dotenv from 'dotenv';

dotenv.config();

export const config = {
  ibkr: {
    host: process.env.IBKR_GATEWAY_HOST || 'localhost',
    port: parseInt(process.env.IBKR_GATEWAY_PORT || '4001', 10),
    clientId: parseInt(process.env.IBKR_CLIENT_ID || '1', 10),
  },
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'ibkr_data',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },
  schedule: {
    cron: process.env.CRON_SCHEDULE || '0 2 * * *', // Daily at 2:00 AM
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};


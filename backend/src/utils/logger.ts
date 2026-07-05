import winston from 'winston';
import { asyncLocalStorage } from '../middlewares/correlation.middleware';

const { combine, timestamp, printf, colorize } = winston.format;

const logFormat = printf(({ level, message, timestamp, ...meta }) => {
  const store = asyncLocalStorage.getStore();
  const correlationId = store?.get('correlationId') || 'N/A';
  return `${timestamp} [${level}] [${correlationId}]: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
});

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), logFormat),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), logFormat),
    }),
  ],
});

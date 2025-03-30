import type { DataSourceOptions } from 'typeorm';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

export function dataSourceFactory(): DataSourceOptions {
  const dbSSLRaw = process.env.DB_SSL;
  const dbSSL = dbSSLRaw === undefined || dbSSLRaw === 'true';
  return {
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT ?? '5432'),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    ssl: dbSSL,
    extra: {
      ssl: dbSSL ? { rejectUnauthorized: false } : false,
    },
    entities: ['dist/**/*.entity.js'],
    migrations: ['dist/src/migrations/*.js'],
  };
}

export default new DataSource(dataSourceFactory());

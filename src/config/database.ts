import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { Category } from '../entities/Category.entity';
import { Product } from '../entities/Product.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USER || 'nutrition_user',
  password: process.env.DB_PASSWORD || 'nutrition_password',
  database: process.env.DB_NAME || 'nutrition',
  synchronize: false, // ВАЖНО: false для использования миграций
  logging: process.env.NODE_ENV === 'development',
  entities: [Category, Product],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: [],
  charset: 'utf8mb4',
  timezone: 'Z',
  extra: {
    connectionLimit: 10,
  },
});



import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import logger from '../utils/logger';
import { User } from '../entities/User';
import { Tenant } from '../entities/Tenant';
import { Store } from '../entities/Store';
import { Product } from '../entities/Product';
import { Customer } from '../entities/Customer';
import { Order } from '../entities/Order';
import { Notification } from '../entities/Notification';

// Tenant-specific entities
import { TenantUser } from '../entities/TenantUser';
import { TenantStore } from '../entities/TenantStore';
import { TenantProduct } from '../entities/TenantProduct';
import { TenantCustomer } from '../entities/TenantCustomer';
import { TenantOrder } from '../entities/TenantOrder';
import { TenantNotification } from '../entities/TenantNotification';

// Load environment variables
config();

// Database connection options
const dbConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'multi_pos',
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Tenant, Store, Product, Customer, Order, Notification],
  migrations: ['src/migrations/*.ts'],
  subscribers: [],
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
};

// Create a connection instance
export const AppDataSource = new DataSource(dbConfig);

// For multi-tenant setup
export const getTenantConnection = async (tenantId: string) => {
  const dbName = `tenant_${tenantId}`;
  
  // In a production environment, you might want to create a new database per tenant
  // For now, we'll use schema-based multi-tenancy
  const tenantConfig: DataSourceOptions = {
    ...dbConfig,
    schema: tenantId,
    entities: [
      TenantUser,
      TenantStore,
      TenantProduct,
      TenantCustomer,
      TenantOrder,
      TenantNotification
    ],
    migrations: ['src/migrations/002_CreateTenantSpecificSchema.ts'],
    subscribers: [],
  };
  
  const tenantDataSource = new DataSource(tenantConfig);
  await tenantDataSource.initialize();
  return tenantDataSource;
};

// Main database connection
export const connectDB = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    logger.info('Connected to PostgreSQL database');
    
    // Create the public schema if it doesn't exist
    await AppDataSource.query('CREATE SCHEMA IF NOT EXISTS public');
    
    // Run migrations for the public schema
    await AppDataSource.runMigrations();
    
  } catch (error) {
    logger.error('Error connecting to PostgreSQL database:', error);
    process.exit(1);
  }
};

// Function to initialize a tenant's database
export const initTenantDatabase = async (tenantId: string): Promise<void> => {
  try {
    const tenantDataSource = await getTenantConnection(tenantId);
    
    // Create the tenant's schema if it doesn't exist
    await tenantDataSource.query(`CREATE SCHEMA IF NOT EXISTS "${tenantId}"`);
    
    // Run migrations for the tenant's schema
    await tenantDataSource.runMigrations();
    
    logger.info(`Initialized database for tenant: ${tenantId}`);
  } catch (error) {
    logger.error(`Error initializing database for tenant ${tenantId}:`, error);
    throw error;
  }
};

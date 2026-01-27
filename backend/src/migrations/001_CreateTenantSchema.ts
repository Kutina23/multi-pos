import { MigrationInterface, QueryRunner, Table, Index, TableForeignKey } from 'typeorm';

export class CreateTenantSchema1640000000001 implements MigrationInterface {
  name = 'CreateTenantSchema1640000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create tenants table
    await queryRunner.createTable(
      new Table({
        name: 'tenants',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()'
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isUnique: true
          },
          {
            name: 'subdomain',
            type: 'varchar',
            length: '100',
            isUnique: true
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true
          },
          {
            name: 'settings',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'logoUrl',
            type: 'varchar',
            length: '500',
            isNullable: true
          },
          {
            name: 'primaryColor',
            type: 'varchar',
            length: '7',
            isNullable: true
          },
          {
            name: 'secondaryColor',
            type: 'varchar',
            length: '7',
            isNullable: true
          },
          {
            name: 'industry',
            type: 'varchar',
            length: '100',
            isNullable: true
          },
          {
            name: 'size',
            type: 'varchar',
            length: '50',
            isNullable: true
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          }
        ]
      }),
      true
    );

    // Create users table with tenant_id
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()'
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isUnique: true
          },
          {
            name: 'password',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'role',
            type: 'enum',
            enum: ['super_admin', 'admin', 'manager', 'cashier', 'accountant', 'user'],
            default: "'user'"
          },
          {
            name: 'tenantId',
            type: 'uuid',
            isNullable: true
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true
          },
          {
            name: 'lastLogin',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'passwordChangedAt',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'passwordResetToken',
            type: 'varchar',
            length: '255',
            isNullable: true
          },
          {
            name: 'passwordResetExpires',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'storeId',
            type: 'uuid',
            isNullable: true
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          }
        ]
      }),
      true
    );

    // Create stores table with tenant_id
    await queryRunner.createTable(
      new Table({
        name: 'stores',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()'
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'type',
            type: 'enum',
            enum: ['physical', 'online', 'hybrid'],
            default: "'physical'"
          },
          {
            name: 'tenantId',
            type: 'uuid'
          },
          {
            name: 'address',
            type: 'jsonb'
          },
          {
            name: 'contact',
            type: 'jsonb'
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['active', 'inactive', 'maintenance'],
            default: "'active'"
          },
          {
            name: 'currency',
            type: 'varchar',
            length: '3',
            default: "'USD'"
          },
          {
            name: 'timezone',
            type: 'varchar',
            length: '50',
            default: "'UTC'"
          },
          {
            name: 'manager',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'staff',
            type: 'integer',
            default: 0
          },
          {
            name: 'openHours',
            type: 'jsonb'
          },
          {
            name: 'settings',
            type: 'jsonb'
          },
          {
            name: 'managerId',
            type: 'uuid',
            isNullable: true
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          }
        ]
      }),
      true
    );

    // Create products table with tenant_id
    await queryRunner.createTable(
      new Table({
        name: 'products',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()'
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'sku',
            type: 'varchar',
            length: '100',
            isUnique: true
          },
          {
            name: 'category',
            type: 'varchar',
            length: '100'
          },
          {
            name: 'price',
            type: 'decimal',
            precision: 10,
            scale: 2
          },
          {
            name: 'cost',
            type: 'decimal',
            precision: 10,
            scale: 2
          },
          {
            name: 'stock',
            type: 'integer'
          },
          {
            name: 'minStock',
            type: 'integer'
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true
          },
          {
            name: 'barcode',
            type: 'varchar',
            length: '100',
            isNullable: true
          },
          {
            name: 'image',
            type: 'varchar',
            length: '500',
            isNullable: true
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['active', 'inactive', 'discontinued'],
            default: "'active'"
          },
          {
            name: 'tenantId',
            type: 'uuid'
          },
          {
            name: 'storeId',
            type: 'uuid',
            isNullable: true
          },
          {
            name: 'variants',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'attributes',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          }
        ]
      }),
      true
    );

    // Create customers table with tenant_id
    await queryRunner.createTable(
      new Table({
        name: 'customers',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()'
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '50',
            isNullable: true
          },
          {
            name: 'address',
            type: 'jsonb'
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['active', 'inactive', 'blacklisted'],
            default: "'active'"
          },
          {
            name: 'totalSpent',
            type: 'decimal',
            precision: 10,
            scale: 2,
            default: 0
          },
          {
            name: 'orderCount',
            type: 'integer',
            default: 0
          },
          {
            name: 'lastOrderDate',
            type: 'date',
            isNullable: true
          },
          {
            name: 'loyalty',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'preferences',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'tenantId',
            type: 'uuid'
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true
          },
          {
            name: 'tags',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          }
        ]
      }),
      true
    );

    // Create orders table with tenant_id
    await queryRunner.createTable(
      new Table({
        name: 'orders',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()'
          },
          {
            name: 'orderNumber',
            type: 'varchar',
            length: '100',
            isUnique: true
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'refunded'],
            default: "'pending'"
          },
          {
            name: 'type',
            type: 'enum',
            enum: ['in_store', 'online', 'phone', 'delivery', 'pickup'],
            default: "'in_store'"
          },
          {
            name: 'paymentStatus',
            type: 'enum',
            enum: ['pending', 'paid', 'partially_paid', 'refunded', 'failed'],
            default: "'pending'"
          },
          {
            name: 'subtotal',
            type: 'decimal',
            precision: 10,
            scale: 2
          },
          {
            name: 'tax',
            type: 'decimal',
            precision: 10,
            scale: 2
          },
          {
            name: 'deliveryFee',
            type: 'decimal',
            precision: 10,
            scale: 2,
            default: 0
          },
          {
            name: 'discount',
            type: 'decimal',
            precision: 10,
            scale: 2,
            default: 0
          },
          {
            name: 'total',
            type: 'decimal',
            precision: 10,
            scale: 2
          },
          {
            name: 'items',
            type: 'jsonb'
          },
          {
            name: 'payments',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'customerId',
            type: 'uuid',
            isNullable: true
          },
          {
            name: 'storeId',
            type: 'uuid'
          },
          {
            name: 'tenantId',
            type: 'uuid'
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true
          },
          {
            name: 'delivery',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'metadata',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          }
        ]
      }),
      true
    );

    // Create notifications table with tenant_id
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()'
          },
          {
            name: 'title',
            type: 'varchar',
            length: '255'
          },
          {
            name: 'message',
            type: 'text'
          },
          {
            name: 'type',
            type: 'enum',
            enum: ['low_stock', 'out_of_stock', 'new_order', 'order_status_update', 'payment_received', 'customer_signup', 'staff_login', 'system_alert', 'maintenance', 'backup_complete', 'security_alert'],
            default: "'system_alert'"
          },
          {
            name: 'priority',
            type: 'enum',
            enum: ['low', 'medium', 'high', 'urgent'],
            default: "'medium'"
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['unread', 'read', 'archived'],
            default: "'unread'"
          },
          {
            name: 'tenantId',
            type: 'uuid'
          },
          {
            name: 'userId',
            type: 'uuid',
            isNullable: true
          },
          {
            name: 'storeId',
            type: 'uuid',
            isNullable: true
          },
          {
            name: 'metadata',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'expiresAt',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'readAt',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'emailSent',
            type: 'boolean',
            default: false
          },
          {
            name: 'smsSent',
            type: 'boolean',
            default: false
          },
          {
            name: 'pushSent',
            type: 'boolean',
            default: false
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          }
        ]
      }),
      true
    );

    // Create indexes for tenant_id columns for performance and data isolation
    await queryRunner.createIndex(
      'users',
      new (Index as any)('IDX_users_tenantId', ['tenantId'])
    );

    await queryRunner.createIndex(
      'stores',
      new (Index as any)('IDX_stores_tenantId', ['tenantId'])
    );

    await queryRunner.createIndex(
      'products',
      new (Index as any)('IDX_products_tenantId', ['tenantId'])
    );

    await queryRunner.createIndex(
      'customers',
      new (Index as any)('IDX_customers_tenantId', ['tenantId'])
    );

    await queryRunner.createIndex(
      'orders',
      new (Index as any)('IDX_orders_tenantId', ['tenantId'])
    );

    await queryRunner.createIndex(
      'notifications',
      new (Index as any)('IDX_notifications_tenantId', ['tenantId'])
    );

    // Create foreign key constraints
    await queryRunner.createForeignKey(
      'users',
      new TableForeignKey({
        columnNames: ['tenantId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tenants',
        onDelete: 'CASCADE'
      })
    );

    await queryRunner.createForeignKey(
      'stores',
      new TableForeignKey({
        columnNames: ['tenantId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tenants',
        onDelete: 'CASCADE'
      })
    );

    await queryRunner.createForeignKey(
      'products',
      new TableForeignKey({
        columnNames: ['tenantId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tenants',
        onDelete: 'CASCADE'
      })
    );

    await queryRunner.createForeignKey(
      'customers',
      new TableForeignKey({
        columnNames: ['tenantId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tenants',
        onDelete: 'CASCADE'
      })
    );

    await queryRunner.createForeignKey(
      'orders',
      new TableForeignKey({
        columnNames: ['tenantId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tenants',
        onDelete: 'CASCADE'
      })
    );

    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        columnNames: ['tenantId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tenants',
        onDelete: 'CASCADE'
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order
    await queryRunner.dropTable('notifications');
    await queryRunner.dropTable('orders');
    await queryRunner.dropTable('customers');
    await queryRunner.dropTable('products');
    await queryRunner.dropTable('stores');
    await queryRunner.dropTable('users');
    await queryRunner.dropTable('tenants');
  }
}

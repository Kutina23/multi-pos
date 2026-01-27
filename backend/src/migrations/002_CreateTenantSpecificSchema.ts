import { MigrationInterface, QueryRunner, Table, Index, TableForeignKey } from 'typeorm';

export class CreateTenantSpecificSchema1640000000002 implements MigrationInterface {
  name = 'CreateTenantSpecificSchema1640000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table for tenant (without super_admin role and without tenant_id column)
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
            enum: ['admin', 'manager', 'cashier', 'accountant', 'user'],
            default: "'user'"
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

    // Create stores table for tenant (without tenant_id column)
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

    // Create products table for tenant (without tenant_id column)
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

    // Create customers table for tenant (without tenant_id column)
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

    // Create orders table for tenant (without tenant_id column)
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

    // Create notifications table for tenant (without tenant_id column, excluding system-level notifications)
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
            enum: ['low_stock', 'out_of_stock', 'new_order', 'order_status_update', 'payment_received', 'customer_signup', 'staff_login'],
            default: "'new_order'"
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

    // Create foreign key constraints for tenant schema
    await queryRunner.createForeignKey(
      'users',
      new TableForeignKey({
        columnNames: ['storeId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'stores',
        onDelete: 'SET NULL'
      })
    );

    await queryRunner.createForeignKey(
      'stores',
      new TableForeignKey({
        columnNames: ['managerId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL'
      })
    );

    await queryRunner.createForeignKey(
      'products',
      new TableForeignKey({
        columnNames: ['storeId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'stores',
        onDelete: 'SET NULL'
      })
    );

    await queryRunner.createForeignKey(
      'orders',
      new TableForeignKey({
        columnNames: ['customerId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'customers',
        onDelete: 'SET NULL'
      })
    );

    await queryRunner.createForeignKey(
      'orders',
      new TableForeignKey({
        columnNames: ['storeId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'stores',
        onDelete: 'RESTRICT'
      })
    );

    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE'
      })
    );

    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        columnNames: ['storeId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'stores',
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
  }
}

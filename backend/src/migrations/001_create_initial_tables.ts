import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitialTables1640000000001 implements MigrationInterface {
    name = 'CreateInitialTables1640000000001';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create tenants table
        await queryRunner.query(`
            CREATE TABLE "tenants" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "subdomain" character varying NOT NULL,
                "isActive" boolean NOT NULL DEFAULT true,
                "settings" jsonb,
                "logoUrl" character varying,
                "primaryColor" character varying,
                "secondaryColor" character varying,
                "industry" character varying,
                "size" character varying,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_tenants_subdomain" UNIQUE ("subdomain"),
                CONSTRAINT "PK_tenants" PRIMARY KEY ("id")
            )
        `);

        // Create users table
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "email" character varying NOT NULL,
                "password" character varying NOT NULL,
                "role" character varying NOT NULL DEFAULT 'user',
                "tenantId" uuid,
                "isActive" boolean NOT NULL DEFAULT true,
                "lastLogin" TIMESTAMP WITH TIME ZONE,
                "passwordChangedAt" TIMESTAMP WITH TIME ZONE,
                "passwordResetToken" character varying,
                "passwordResetExpires" TIMESTAMP WITH TIME ZONE,
                "storeId" uuid,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_users_email" UNIQUE ("email"),
                CONSTRAINT "PK_users" PRIMARY KEY ("id")
            )
        `);

        // Create stores table
        await queryRunner.query(`
            CREATE TABLE "stores" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "type" character varying NOT NULL DEFAULT 'physical',
                "tenantId" uuid NOT NULL,
                "address" jsonb NOT NULL,
                "contact" jsonb NOT NULL,
                "status" character varying NOT NULL DEFAULT 'active',
                "currency" character varying NOT NULL DEFAULT 'USD',
                "timezone" character varying NOT NULL DEFAULT 'UTC',
                "manager" character varying NOT NULL,
                "staff" integer NOT NULL DEFAULT 0,
                "openHours" jsonb NOT NULL,
                "settings" jsonb NOT NULL,
                "managerId" uuid,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_stores" PRIMARY KEY ("id")
            )
        `);

        // Create customers table
        await queryRunner.query(`
            CREATE TABLE "customers" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "email" character varying NOT NULL,
                "phone" character varying,
                "address" jsonb NOT NULL,
                "status" character varying NOT NULL DEFAULT 'active',
                "totalSpent" numeric(10,2) NOT NULL DEFAULT 0,
                "orderCount" integer NOT NULL DEFAULT 0,
                "lastOrderDate" date,
                "loyalty" jsonb,
                "preferences" jsonb,
                "tenantId" uuid NOT NULL,
                "notes" character varying,
                "tags" jsonb,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_customers" PRIMARY KEY ("id")
            )
        `);

        // Create products table
        await queryRunner.query(`
            CREATE TABLE "products" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "sku" character varying NOT NULL,
                "category" character varying NOT NULL,
                "price" numeric(10,2) NOT NULL,
                "cost" numeric(10,2) NOT NULL,
                "stock" integer NOT NULL,
                "minStock" integer NOT NULL,
                "description" character varying,
                "barcode" character varying,
                "image" character varying,
                "status" character varying NOT NULL DEFAULT 'active',
                "tenantId" uuid NOT NULL,
                "storeId" uuid,
                "variants" jsonb,
                "attributes" jsonb,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_products_sku" UNIQUE ("sku"),
                CONSTRAINT "PK_products" PRIMARY KEY ("id")
            )
        `);

        // Create orders table
        await queryRunner.query(`
            CREATE TABLE "orders" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "orderNumber" character varying NOT NULL,
                "status" character varying NOT NULL DEFAULT 'pending',
                "type" character varying NOT NULL DEFAULT 'in_store',
                "paymentStatus" character varying NOT NULL DEFAULT 'pending',
                "subtotal" numeric(10,2) NOT NULL,
                "tax" numeric(10,2) NOT NULL,
                "deliveryFee" numeric(10,2) NOT NULL DEFAULT 0,
                "discount" numeric(10,2) NOT NULL DEFAULT 0,
                "total" numeric(10,2) NOT NULL,
                "items" jsonb NOT NULL,
                "payments" jsonb,
                "customerId" uuid,
                "storeId" uuid NOT NULL,
                "tenantId" uuid NOT NULL,
                "notes" character varying,
                "delivery" jsonb,
                "metadata" jsonb,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_orders_orderNumber" UNIQUE ("orderNumber"),
                CONSTRAINT "PK_orders" PRIMARY KEY ("id")
            )
        `);

        // Create foreign key constraints
        await queryRunner.query(`
            ALTER TABLE "users" ADD CONSTRAINT "FK_users_tenant" 
            FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "stores" ADD CONSTRAINT "FK_stores_tenant" 
            FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "stores" ADD CONSTRAINT "FK_stores_manager" 
            FOREIGN KEY ("managerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "customers" ADD CONSTRAINT "FK_customers_tenant" 
            FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "products" ADD CONSTRAINT "FK_products_tenant" 
            FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "products" ADD CONSTRAINT "FK_products_store" 
            FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE SET NULL ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "orders" ADD CONSTRAINT "FK_orders_customer" 
            FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "orders" ADD CONSTRAINT "FK_orders_store" 
            FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "orders" ADD CONSTRAINT "FK_orders_tenant" 
            FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        // Create indexes for performance
        await queryRunner.query(`CREATE INDEX "IDX_users_tenantId" ON "users" ("tenantId")`);
        await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "users" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_users_role" ON "users" ("role")`);
        
        await queryRunner.query(`CREATE INDEX "IDX_stores_tenantId" ON "stores" ("tenantId")`);
        await queryRunner.query(`CREATE INDEX "IDX_stores_status" ON "stores" ("status")`);
        
        await queryRunner.query(`CREATE INDEX "IDX_customers_tenantId" ON "customers" ("tenantId")`);
        await queryRunner.query(`CREATE INDEX "IDX_customers_email" ON "customers" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_customers_status" ON "customers" ("status")`);
        
        await queryRunner.query(`CREATE INDEX "IDX_products_tenantId" ON "products" ("tenantId")`);
        await queryRunner.query(`CREATE INDEX "IDX_products_storeId" ON "products" ("storeId")`);
        await queryRunner.query(`CREATE INDEX "IDX_products_sku" ON "products" ("sku")`);
        await queryRunner.query(`CREATE INDEX "IDX_products_category" ON "products" ("category")`);
        await queryRunner.query(`CREATE INDEX "IDX_products_status" ON "products" ("status")`);
        
        await queryRunner.query(`CREATE INDEX "IDX_orders_tenantId" ON "orders" ("tenantId")`);
        await queryRunner.query(`CREATE INDEX "IDX_orders_storeId" ON "orders" ("storeId")`);
        await queryRunner.query(`CREATE INDEX "IDX_orders_customerId" ON "orders" ("customerId")`);
        await queryRunner.query(`CREATE INDEX "IDX_orders_status" ON "orders" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_orders_orderNumber" ON "orders" ("orderNumber")`);
        await queryRunner.query(`CREATE INDEX "IDX_orders_createdAt" ON "orders" ("createdAt")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop tables in reverse order
        await queryRunner.query(`DROP TABLE "orders"`);
        await queryRunner.query(`DROP TABLE "products"`);
        await queryRunner.query(`DROP TABLE "customers"`);
        await queryRunner.query(`DROP TABLE "stores"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "tenants"`);
    }
}

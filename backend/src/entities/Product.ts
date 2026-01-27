import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { Tenant } from './Tenant';
import { Store } from './Store';

export enum ProductStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCONTINUED = 'discontinued',
}

@Entity('products')
export class Product extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  sku: string;

  @Column()
  category: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  cost: number;

  @Column()
  stock: number;

  @Column({ name: 'min_stock' })
  minStock: number;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  barcode: string;

  @Column({ nullable: true })
  image: string;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ACTIVE,
  })
  status: ProductStatus;

  @Column({ name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'store_id', nullable: true })
  storeId: string;

  @ManyToOne(() => Store, (store) => store.id, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'store_id' })
  store: Store;

  @Column({ type: 'jsonb', nullable: true })
  variants: {
    size?: string;
    color?: string;
    weight?: string;
    [key: string]: any;
  }[];

  @Column({ type: 'jsonb', nullable: true })
  attributes: {
    brand?: string;
    manufacturer?: string;
    weight?: number;
    dimensions?: {
      length: number;
      width: number;
      height: number;
    };
    [key: string]: any;
  };
}

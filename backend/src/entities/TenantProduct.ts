import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './BaseEntity';

@Entity('products')
export class TenantProduct extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true, length: '100' })
  sku: string;

  @Column({ length: '100' })
  category: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  cost: number;

  @Column({ type: 'integer' })
  stock: number;

  @Column({ type: 'integer' })
  minStock: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ length: '100', nullable: true })
  barcode: string | null;

  @Column({ length: '500', nullable: true })
  image: string | null;

  @Column({
    type: 'enum',
    enum: ['active', 'inactive', 'discontinued'],
    default: 'active',
  })
  status: string;

  @ManyToOne('TenantStore', { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'store_id' })
  store: any;

  @Column({ name: 'store_id', nullable: true })
  storeId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  variants: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  attributes: Record<string, any> | null;
}

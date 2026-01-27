import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { TenantStore } from './TenantStore';
import { TenantCustomer } from './TenantCustomer';

@Entity('orders')
export class TenantOrder extends BaseEntity {
  @Column({ unique: true, length: '100' })
  orderNumber: string;

  @Column({
    type: 'enum',
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'refunded'],
    default: 'pending',
  })
  status: string;

  @Column({
    type: 'enum',
    enum: ['in_store', 'online', 'phone', 'delivery', 'pickup'],
    default: 'in_store',
  })
  type: string;

  @Column({
    type: 'enum',
    enum: ['pending', 'paid', 'partially_paid', 'refunded', 'failed'],
    default: 'pending',
  })
  paymentStatus: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  tax: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  deliveryFee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @Column({ type: 'jsonb' })
  items: Record<string, any>[];

  @Column({ type: 'jsonb', nullable: true })
  payments: Record<string, any> | null;

  @ManyToOne(() => TenantCustomer, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'customer_id' })
  customer: TenantCustomer;

  @Column({ name: 'customer_id', nullable: true })
  customerId: string | null;

  @ManyToOne(() => TenantStore, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'store_id' })
  store: TenantStore;

  @Column({ name: 'store_id' })
  storeId: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'jsonb', nullable: true })
  delivery: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;
}

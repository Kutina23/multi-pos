import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { TenantStore } from './TenantStore';

@Entity('customers')
export class TenantCustomer extends BaseEntity {
  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ length: '50', nullable: true })
  phone: string | null;

  @Column({ type: 'jsonb' })
  address: Record<string, any>;

  @Column({
    type: 'enum',
    enum: ['active', 'inactive', 'blacklisted'],
    default: 'active',
  })
  status: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalSpent: number;

  @Column({ type: 'integer', default: 0 })
  orderCount: number;

  @Column({ type: 'date', nullable: true })
  lastOrderDate: Date | null;

  @Column({ type: 'jsonb', nullable: true })
  loyalty: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  preferences: Record<string, any> | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'jsonb', nullable: true })
  tags: Record<string, any> | null;
}

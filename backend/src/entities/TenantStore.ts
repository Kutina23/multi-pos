import { Entity, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { TenantUser } from './TenantUser';

@Entity('stores')
export class TenantStore extends BaseEntity {
  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: ['physical', 'online', 'hybrid'],
    default: 'physical',
  })
  type: string;

  @Column({ type: 'jsonb' })
  address: Record<string, any>;

  @Column({ type: 'jsonb' })
  contact: Record<string, any>;

  @Column({
    type: 'enum',
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active',
  })
  status: string;

  @Column({ length: '3', default: 'GHC' })
  currency: string;

  @Column({ length: '50', default: 'UTC' })
  timezone: string;

  @Column()
  manager: string;

  @Column({ type: 'integer', default: 0 })
  staff: number;

  @Column({ type: 'jsonb' })
  openHours: Record<string, any>;

  @Column({ type: 'jsonb' })
  settings: Record<string, any>;

  @ManyToOne(() => TenantUser, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'manager_id' })
  managerUser: TenantUser;

  @Column({ name: 'manager_id', nullable: true })
  managerId: string | null;

  @OneToMany('TenantProduct', 'store')
  products: any[];

  @OneToMany('TenantOrder', 'store')
  orders: any[];

  @OneToMany('TenantNotification', 'store')
  notifications: any[];
}

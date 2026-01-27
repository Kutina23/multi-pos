import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { Tenant } from './Tenant';
import { User } from './User';

export enum StoreType {
  PHYSICAL = 'physical',
  ONLINE = 'online',
  HYBRID = 'hybrid',
}

export enum StoreStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
}

@Entity('stores')
export class Store extends BaseEntity {
  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: StoreType,
    default: StoreType.PHYSICAL,
  })
  type: StoreType;

  @Column({ name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'jsonb' })
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };

  @Column({ type: 'jsonb' })
  contact: {
    phone: string;
    email: string;
    website?: string;
  };

  @Column({
    type: 'enum',
    enum: StoreStatus,
    default: StoreStatus.ACTIVE,
  })
  status: StoreStatus;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ default: 'UTC' })
  timezone: string;

  @Column()
  manager: string;

  @Column({ default: 0 })
  staff: number;

  @Column({ type: 'jsonb' })
  openHours: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };

  @Column({ type: 'jsonb' })
  settings: {
    enableOnlineOrders: boolean;
    enableDelivery: boolean;
    enablePickup: boolean;
    taxRate: number;
    deliveryFee: number;
  };

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'manager_id' })
  managerUser: User;
}

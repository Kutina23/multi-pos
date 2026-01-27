import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './BaseEntity';
import { TenantUser } from './TenantUser';
import { TenantStore } from './TenantStore';

@Entity('notifications')
export class TenantNotification extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({
    type: 'enum',
    enum: ['low_stock', 'out_of_stock', 'new_order', 'order_status_update', 'payment_received', 'customer_signup', 'staff_login'],
    default: 'new_order',
  })
  type: string;

  @Column({
    type: 'enum',
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  })
  priority: string;

  @Column({
    type: 'enum',
    enum: ['unread', 'read', 'archived'],
    default: 'unread',
  })
  status: string;

  @ManyToOne(() => TenantUser, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: TenantUser;

  @Column({ name: 'user_id', nullable: true })
  userId: string | null;

  @ManyToOne(() => TenantStore, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'store_id' })
  store: TenantStore;

  @Column({ name: 'store_id', nullable: true })
  storeId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date | null;

  @Column({ default: false })
  emailSent: boolean;

  @Column({ default: false })
  smsSent: boolean;

  @Column({ default: false })
  pushSent: boolean;
}

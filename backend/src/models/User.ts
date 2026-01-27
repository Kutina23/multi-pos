import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DataSource } from 'typeorm';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { getTenantConnection } from '../config/database';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ select: false })
  password: string;

  @Column()
  role: 'user' | 'admin' | 'manager' | 'cashier' | 'accountant';

  @Column()
  tenantId: string;

  @Column({ default: true })
  active: boolean;

  @Column({ nullable: true })
  passwordChangedAt?: Date;

  @Column({ nullable: true })
  passwordResetToken?: string;

  @Column({ nullable: true })
  passwordResetExpires?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Instance methods
  async comparePassword(candidatePassword: string): Promise<boolean> {
    return await bcrypt.compare(candidatePassword, this.password);
  }

  changedPasswordAfter(JWTTimestamp: number): boolean {
    if (this.passwordChangedAt) {
      const changedTimestamp = Math.floor(this.passwordChangedAt.getTime() / 1000);
      return JWTTimestamp < changedTimestamp;
    }
    return false;
  }

  createPasswordResetToken(): string {
    const resetToken = crypto.randomBytes(32).toString('hex');

    this.passwordResetToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    this.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    return resetToken;
  }

  // Static method to get repository for tenant
  static async getRepository(tenantId: string) {
    const connection = await getTenantConnection(tenantId);
    return connection.getRepository(User);
  }
}


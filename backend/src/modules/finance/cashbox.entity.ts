import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('cashboxes')
export class CashboxEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) location_id: string;
  @Column() name: string;
  @Column() code: string;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) cash_balance: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) bank_balance: number;
  @Column({ default: true }) is_active: boolean;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

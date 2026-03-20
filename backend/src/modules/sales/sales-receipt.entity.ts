import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('sales_receipts')
export class SalesReceiptEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid' }) location_id: string;
  @Column({ type: 'uuid', nullable: true }) cashbox_id: string;
  @Column({ type: 'uuid', nullable: true }) counterparty_id: string;
  @Column() number: string;
  @Column({ default: 'open' }) status: string;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) subtotal: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) discount_amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) total_amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) paid_amount: number;
  @Column({ type: 'timestamp', nullable: true }) closed_at: Date;
  @Column({ type: 'uuid', nullable: true }) seller_id: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('sales_receipt_items')
export class SalesReceiptItemEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) sales_receipt_id: string;
  @Column({ type: 'uuid', nullable: true }) product_id: string;
  @Column({ nullable: true }) name_snapshot: string;
  @Column({ nullable: true }) sku_snapshot: string;
  @Column({ type: 'decimal', precision: 15, scale: 3, default: 1 }) quantity: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) unit_price: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) discount_amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) total_amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) cost_amount: number;
  @CreateDateColumn() created_at: Date;
}

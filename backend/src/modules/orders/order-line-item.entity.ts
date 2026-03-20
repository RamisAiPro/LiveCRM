import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('order_line_items')
export class OrderLineItemEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) service_order_id: string;
  @Column({ type: 'uuid', nullable: true }) line_item_type_id: string;
  @Column({ type: 'uuid', nullable: true }) product_id: string;
  @Column({ type: 'uuid', nullable: true }) master_id: string;
  @Column({ nullable: true }) name_snapshot: string;
  @Column({ nullable: true }) sku_snapshot: string;
  @Column({ type: 'decimal', precision: 15, scale: 3, default: 1 }) quantity: number;
  @Column({ default: 'pcs' }) unit: string;
  @Column({ default: 0 }) warranty_days: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) purchase_price: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) sale_price: number;
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 }) discount_percent: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) discount_amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) total_amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) cost_amount: number;
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 }) payroll_percent: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) payroll_amount: number;
  @Column({ default: false }) is_system_generated: boolean;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

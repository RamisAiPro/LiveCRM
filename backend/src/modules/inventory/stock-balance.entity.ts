import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('stock_balances')
export class StockBalanceEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) warehouse_id: string;
  @Column({ type: 'uuid' }) product_id: string;
  @Column({ type: 'decimal', precision: 15, scale: 3, default: 0 }) quantity: number;
  @Column({ type: 'decimal', precision: 15, scale: 3, default: 0 }) reserved_quantity: number;
  @UpdateDateColumn() updated_at: Date;
}

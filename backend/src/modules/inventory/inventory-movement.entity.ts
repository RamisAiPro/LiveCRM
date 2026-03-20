import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('inventory_movements')
export class InventoryMovementEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid' }) warehouse_id: string;
  @Column({ type: 'uuid' }) product_id: string;
  @Column() movement_type: string;
  @Column({ type: 'decimal', precision: 15, scale: 3 }) quantity: number;
  @Column({ nullable: true }) source_type: string;
  @Column({ type: 'uuid', nullable: true }) source_id: string;
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) unit_cost: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) unit_price: number;
  @Column({ nullable: true }) comment: string;
  @CreateDateColumn() created_at: Date;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) category_id: string;
  @Column({ default: 'product' }) type: string;
  @Column({ nullable: true }) sku: string;
  @Column() name: string;
  @Column({ nullable: true }) description: string;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) purchase_price: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) sale_price: number;
  @Column({ nullable: true }) barcode: string;
  @Column({ default: 'pcs' }) unit: string;
  @Column({ default: true }) is_active: boolean;
  @Column({ nullable: true }) external_url: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;
}

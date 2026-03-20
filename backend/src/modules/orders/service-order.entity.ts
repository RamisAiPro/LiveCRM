import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity('service_orders')
export class ServiceOrderEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid' }) location_id: string;
  @Column() number: string;
  @Column({ type: 'uuid', nullable: true }) counterparty_id: string;
  @Column({ type: 'uuid', nullable: true }) order_type_id: string;
  @Column({ type: 'uuid', nullable: true }) current_status_id: string;
  @Column({ type: 'uuid', nullable: true }) manager_id: string;
  @Column({ type: 'uuid', nullable: true }) master_id: string;
  @Column({ type: 'uuid', nullable: true }) device_id: string;
  @Column({ nullable: true }) city_snapshot: string;
  @Column({ nullable: true }) street_snapshot: string;
  @Column({ nullable: true }) house_snapshot: string;
  @Column({ nullable: true }) entrance_snapshot: string;
  @Column({ nullable: true }) floor_snapshot: string;
  @Column({ nullable: true }) apartment_snapshot: string;
  @Column({ nullable: true }) client_name_snapshot: string;
  @Column({ nullable: true }) phone_snapshot: string;
  @Column({ type: 'uuid', nullable: true }) ad_source_id: string;
  @Column({ type: 'timestamp', nullable: true }) received_at: Date;
  @Column({ type: 'timestamp', nullable: true }) deadline_at: Date;
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) estimated_price: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) service_price: number;
  @Column({ default: 'none' }) discount_type: string;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) discount_value: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) total_amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) paid_amount: number;
  @Column({ default: 'unpaid' }) payment_state: string;
  @Column({ nullable: true }) call_summary: string;
  @Column({ nullable: true }) verdict: string;
  @Column({ default: false }) is_closed: boolean;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
  @Column({ type: 'uuid', nullable: true }) updated_by: string;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;
}

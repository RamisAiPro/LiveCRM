import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('order_status_history')
export class OrderStatusHistoryEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) service_order_id: string;
  @Column({ type: 'uuid', nullable: true }) from_status_id: string;
  @Column({ type: 'uuid', nullable: true }) to_status_id: string;
  @Column({ type: 'uuid', nullable: true }) changed_by: string;
  @Column({ type: 'timestamp', default: () => 'NOW()' }) changed_at: Date;
  @Column({ nullable: true }) comment: string;
  @Column({ type: 'int', nullable: true }) duration_sec_from_previous: number;
}

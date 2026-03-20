import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('order_events')
export class OrderEventEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) service_order_id: string;
  @Column() event_type: string;
  @Column({ type: 'uuid', nullable: true }) author_id: string;
  @Column({ type: 'jsonb', default: '{}' }) payload_json: any;
  @Column({ default: false }) visible_for_client: boolean;
  @Column({ type: 'timestamp', default: () => 'NOW()' }) happened_at: Date;
}

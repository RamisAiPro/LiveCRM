import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('call_logs')
export class CallLogEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) location_id: string;
  @Column({ type: 'uuid', nullable: true }) counterparty_id: string;
  @Column({ type: 'uuid', nullable: true }) service_order_id: string;
  @Column() direction: string;
  @Column() phone_number: string;
  @Column({ nullable: true }) extension: string;
  @Column({ type: 'timestamp', default: () => 'NOW()' }) started_at: Date;
  @Column({ type: 'timestamp', nullable: true }) ended_at: Date;
  @Column({ default: 0 }) duration_sec: number;
  @Column({ nullable: true }) result: string;
  @Column({ nullable: true }) call_provider_id: string;
  @Column({ nullable: true }) external_call_id: string;
  @Column({ nullable: true }) recording_url: string;
  @Column({ type: 'uuid', nullable: true }) operator_user_id: string;
  @CreateDateColumn() created_at: Date;
}

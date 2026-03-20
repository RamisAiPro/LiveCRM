import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('audit_events')
export class AuditEventEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) user_id: string;
  @Column() entity_type: string;
  @Column({ type: 'uuid', nullable: true }) entity_id: string;
  @Column() action: string;
  @Column({ type: 'jsonb', default: '{}' }) payload_json: any;
  @Column({ nullable: true }) ip_address: string;
  @CreateDateColumn() created_at: Date;
}

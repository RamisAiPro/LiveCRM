import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('payroll_entries')
export class PayrollEntryEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) location_id: string;
  @Column({ type: 'uuid' }) period_id: string;
  @Column({ type: 'uuid' }) user_id: string;
  @Column() entry_type: string;
  @Column({ nullable: true }) source_type: string;
  @Column({ type: 'uuid', nullable: true }) source_id: string;
  @Column({ type: 'decimal', precision: 15, scale: 2 }) amount: number;
  @Column({ nullable: true }) comment: string;
  @Column({ default: false }) is_auto_generated: boolean;
  @CreateDateColumn() created_at: Date;
}

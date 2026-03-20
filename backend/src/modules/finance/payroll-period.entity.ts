import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('payroll_periods')
export class PayrollPeriodEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) location_id: string;
  @Column() year: number;
  @Column() month: number;
  @Column({ type: 'date' }) period_from: Date;
  @Column({ type: 'date' }) period_to: Date;
  @Column({ default: 'open' }) status: string;
  @Column({ type: 'timestamp', nullable: true }) closed_at: Date;
  @Column({ type: 'uuid', nullable: true }) closed_by: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

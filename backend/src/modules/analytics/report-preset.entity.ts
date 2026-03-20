import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('report_presets')
export class ReportPresetEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) user_id: string;
  @Column() report_code: string;
  @Column() name: string;
  @Column({ type: 'jsonb', default: '{}' }) filters_json: Record<string, any>;
  @Column({ default: false }) is_default: boolean;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

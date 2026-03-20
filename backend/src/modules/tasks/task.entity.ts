import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('tasks')
export class TaskEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) location_id: string;
  @Column({ type: 'uuid', nullable: true }) status_id: string;
  @Column() title: string;
  @Column({ nullable: true }) description: string;
  @Column({ type: 'uuid', nullable: true }) assignee_id: string;
  @Column({ type: 'uuid', nullable: true }) author_id: string;
  @Column({ type: 'timestamp', nullable: true }) due_at: Date;
  @Column({ default: 'medium' }) priority: string;
  @Column({ default: false }) is_archived: boolean;
  @Column({ default: 0 }) sort_order: number;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;
}

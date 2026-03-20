import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('notifications')
export class NotificationEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) user_id: string;
  @Column() type: string;
  @Column() title: string;
  @Column({ nullable: true }) body: string;
  @Column({ nullable: true }) entity_type: string;
  @Column({ type: 'uuid', nullable: true }) entity_id: string;
  @Column({ default: false }) is_read: boolean;
  @CreateDateColumn() created_at: Date;
}

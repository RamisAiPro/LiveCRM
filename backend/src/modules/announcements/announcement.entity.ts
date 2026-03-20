import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('announcements')
export class AnnouncementEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) location_id: string;
  @Column({ type: 'uuid', nullable: true }) product_id: string;
  @Column() title: string;
  @Column({ type: 'decimal', precision: 15, scale: 3, default: 0 }) quantity: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) price: number;
  @Column({ default: 'RUB' }) currency: string;
  @Column({ nullable: true }) company_name_snapshot: string;
  @Column({ nullable: true }) note: string;
  @Column({ default: 'active' }) status: string;
  @Column({ type: 'uuid', nullable: true }) published_by: string;
  @Column({ type: 'timestamp', nullable: true }) expires_at: Date;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;
}

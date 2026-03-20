import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrganizationEntity } from './organization.entity';

@Entity('locations')
export class LocationEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column() name: string;
  @Column({ nullable: true }) city: string;
  @Column({ nullable: true }) address: string;
  @Column({ nullable: true }) phone: string;
  @Column({ default: true }) is_active: boolean;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
  @Column({ type: 'uuid', nullable: true }) updated_by: string;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;

  @ManyToOne(() => OrganizationEntity) @JoinColumn({ name: 'organization_id' }) organization: OrganizationEntity;
}

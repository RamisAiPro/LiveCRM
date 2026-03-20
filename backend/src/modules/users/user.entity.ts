import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrganizationEntity } from '../organizations/organization.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column() email: string;
  @Column({ nullable: true }) phone: string;
  @Column() full_name: string;
  @Column() password_hash: string;
  @Column({ nullable: true }) employee_code: string;
  @Column({ default: 'active' }) status: string;
  @Column({ nullable: true }) avatar_url: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
  @Column({ type: 'uuid', nullable: true }) updated_by: string;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;

  @ManyToOne(() => OrganizationEntity) @JoinColumn({ name: 'organization_id' }) organization: OrganizationEntity;
}

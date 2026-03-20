import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

@Entity('organizations')
export class OrganizationEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column({ nullable: true }) legal_name: string;
  @Column({ nullable: true }) tax_id: string;
  @Column({ default: 'active' }) status: string;
  @Column({ default: 'Europe/Moscow' }) timezone: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
  @Column({ type: 'uuid', nullable: true }) updated_by: string;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;
}

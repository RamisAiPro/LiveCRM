import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';

@Entity('counterparties')
export class CounterpartyEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) counterparty_type_id: string;
  @Column({ nullable: true }) full_name: string;
  @Column({ nullable: true }) short_name: string;
  @Column({ nullable: true }) display_name: string;
  @Column({ nullable: true }) phone_primary: string;
  @Column({ nullable: true }) email_primary: string;
  @Column({ type: 'date', nullable: true }) birth_date: Date;
  @Column({ nullable: true }) age_group: string;
  @Column({ type: 'uuid', nullable: true }) ad_source_id: string;
  @Column({ nullable: true }) tax_id: string;
  @Column({ nullable: true }) passport_series: string;
  @Column({ nullable: true }) passport_number: string;
  @Column({ nullable: true }) issued_by: string;
  @Column({ type: 'date', nullable: true }) issued_at: Date;
  @Column({ nullable: true }) division_code: string;
  @Column({ nullable: true }) birth_place: string;
  @Column({ nullable: true }) comment: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
  @Column({ type: 'uuid', nullable: true }) updated_by: string;
  @Column({ type: 'timestamp', nullable: true }) deleted_at: Date;
}

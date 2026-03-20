import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('counterparty_contacts')
export class CounterpartyContactEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) counterparty_id: string;
  @Column() contact_type: string;
  @Column() value: string;
  @Column({ nullable: true }) label: string;
  @Column({ default: false }) is_primary: boolean;
  @Column({ default: false }) is_verified: boolean;
  @CreateDateColumn() created_at: Date;
}

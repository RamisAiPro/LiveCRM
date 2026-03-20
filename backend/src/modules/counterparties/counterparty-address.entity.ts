import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('counterparty_addresses')
export class CounterpartyAddressEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) counterparty_id: string;
  @Column({ default: 'main' }) address_type: string;
  @Column({ nullable: true }) city: string;
  @Column({ nullable: true }) street: string;
  @Column({ nullable: true }) house: string;
  @Column({ nullable: true }) building: string;
  @Column({ nullable: true }) entrance: string;
  @Column({ nullable: true }) floor: string;
  @Column({ nullable: true }) apartment: string;
  @Column({ nullable: true }) address_line: string;
  @Column({ default: true }) is_primary: boolean;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}

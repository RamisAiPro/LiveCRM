import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('cash_transactions')
export class CashTransactionEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) organization_id: string;
  @Column({ type: 'uuid', nullable: true }) location_id: string;
  @Column({ type: 'uuid' }) cashbox_id: string;
  @Column({ type: 'uuid', nullable: true }) article_id: string;
  @Column({ type: 'uuid', nullable: true }) related_cashbox_id: string;
  @Column({ nullable: true }) entity_type: string;
  @Column({ type: 'uuid', nullable: true }) entity_id: string;
  @Column() direction: string;
  @Column({ type: 'uuid', nullable: true }) payment_method_id: string;
  @Column({ type: 'decimal', precision: 15, scale: 2 }) amount: number;
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) balance_after: number;
  @Column({ type: 'uuid', nullable: true }) responsible_user_id: string;
  @Column({ type: 'uuid', nullable: true }) recipient_counterparty_id: string;
  @Column({ nullable: true }) comment: string;
  @Column({ type: 'timestamp', default: () => 'NOW()' }) posted_at: Date;
  @CreateDateColumn() created_at: Date;
}

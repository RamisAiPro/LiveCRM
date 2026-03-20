import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('service_order_photos')
export class ServiceOrderPhotoEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) service_order_id: string;
  @Column() file_url: string;
  @Column({ nullable: true }) thumbnail_url: string;
  @Column({ nullable: true }) mime_type: string;
  @Column({ nullable: true }) file_size: number;
  @Column({ type: 'uuid', nullable: true }) uploaded_by: string;
  @Column({ default: 0 }) sort_order: number;
  @CreateDateColumn() created_at: Date;
}

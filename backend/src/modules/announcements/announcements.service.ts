import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { AnnouncementEntity } from './announcement.entity';

@Injectable()
export class AnnouncementsService {
  constructor(@InjectRepository(AnnouncementEntity) private repo: Repository<AnnouncementEntity>) {}

  async findAll(orgId: string, query: any) {
    const qb = this.repo.createQueryBuilder('a')
      .where('a.organization_id = :orgId', { orgId })
      .andWhere('a.deleted_at IS NULL')
      .andWhere("a.status = 'active'");
    if (query.search) qb.andWhere('a.title ILIKE :s', { s: `%${query.search}%` });
    qb.orderBy('a.created_at', 'DESC');
    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async create(orgId: string, data: any, userId: string) {
    const ann = this.repo.create({ ...data, organization_id: orgId, published_by: userId });
    return this.repo.save(ann);
  }

  async update(orgId: string, id: string, data: any) {
    const ann = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!ann) throw new NotFoundException();
    await this.repo.update(id, data);
    return this.repo.findOne({ where: { id, organization_id: orgId } });
  }

  async remove(orgId: string, id: string) {
    const ann = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!ann) throw new NotFoundException();
    await this.repo.update(id, { deleted_at: new Date() });
    return { success: true };
  }
}

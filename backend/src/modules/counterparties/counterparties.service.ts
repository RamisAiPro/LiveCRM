import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike, IsNull } from 'typeorm';
import { CounterpartyEntity } from './counterparty.entity';
import { CounterpartyAddressEntity } from './counterparty-address.entity';
import { CounterpartyContactEntity } from './counterparty-contact.entity';

@Injectable()
export class CounterpartiesService {
  constructor(
    @InjectRepository(CounterpartyEntity) private repo: Repository<CounterpartyEntity>,
    @InjectRepository(CounterpartyAddressEntity) private addrRepo: Repository<CounterpartyAddressEntity>,
    @InjectRepository(CounterpartyContactEntity) private contactRepo: Repository<CounterpartyContactEntity>,
  ) {}

  async findAll(orgId: string, query: { search?: string; typeId?: string; adSourceId?: string; page?: number; limit?: number }) {
    const qb = this.repo.createQueryBuilder('c')
      .where('c.organization_id = :orgId', { orgId })
      .andWhere('c.deleted_at IS NULL');
    if (query.search) {
      qb.andWhere('(c.display_name ILIKE :s OR c.phone_primary ILIKE :s OR c.full_name ILIKE :s)', { s: `%${query.search}%` });
    }
    if (query.typeId) qb.andWhere('c.counterparty_type_id = :typeId', { typeId: query.typeId });
    if (query.adSourceId) qb.andWhere('c.ad_source_id = :adSourceId', { adSourceId: query.adSourceId });
    
    const page = query.page || 1;
    const limit = query.limit || 50;
    qb.orderBy('c.display_name', 'ASC').skip((page - 1) * limit).take(limit);
    
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(orgId: string, id: string) {
    const cp = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!cp) throw new NotFoundException();
    const addresses = await this.addrRepo.find({ where: { counterparty_id: id } });
    const contacts = await this.contactRepo.find({ where: { counterparty_id: id } });
    return { ...cp, addresses, contacts };
  }

  async create(orgId: string, data: Partial<CounterpartyEntity> & { address?: any }) {
    const cp = this.repo.create({
      ...data,
      organization_id: orgId,
      display_name: data.display_name || data.full_name || data.short_name,
    });
    const saved = await this.repo.save(cp);
    if (data.address) {
      const addr = this.addrRepo.create({ ...data.address, counterparty_id: saved.id });
      await this.addrRepo.save(addr);
    }
    return saved;
  }

  async update(orgId: string, id: string, data: Partial<CounterpartyEntity>) {
    const cp = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!cp) throw new NotFoundException();
    await this.repo.update(id, data);
    return this.findOne(orgId, id);
  }

  async remove(orgId: string, id: string) {
    const cp = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!cp) throw new NotFoundException();
    await this.repo.update(id, { deleted_at: new Date() });
    return { success: true };
  }

  async findByPhone(orgId: string, phone: string) {
    return this.repo.findOne({ where: { organization_id: orgId, phone_primary: phone, deleted_at: IsNull() } });
  }

  async getTypes(orgId: string) {
    return this.repo.query('SELECT * FROM counterparty_types WHERE organization_id = $1 ORDER BY name', [orgId]);
  }

  async getAdSources(orgId: string) {
    return this.repo.query('SELECT * FROM ad_sources WHERE organization_id = $1 AND is_active = true ORDER BY sort_order', [orgId]);
  }
}

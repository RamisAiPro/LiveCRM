import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { OrganizationEntity } from './organization.entity';
import { LocationEntity } from './location.entity';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(OrganizationEntity) private orgRepo: Repository<OrganizationEntity>,
    @InjectRepository(LocationEntity) private locRepo: Repository<LocationEntity>,
  ) {}

  async getOrganization(id: string) {
    return this.orgRepo.findOne({ where: { id } });
  }

  async getLocations(orgId: string) {
    return this.locRepo.find({ where: { organization_id: orgId, is_active: true, deleted_at: IsNull() }, order: { name: 'ASC' } });
  }

  async createLocation(orgId: string, data: Partial<LocationEntity>) {
    const loc = this.locRepo.create({ ...data, organization_id: orgId });
    return this.locRepo.save(loc);
  }
}

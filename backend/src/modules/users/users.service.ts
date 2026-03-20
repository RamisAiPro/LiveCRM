import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { UserEntity } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(UserEntity) private repo: Repository<UserEntity>) {}

  async findAll(orgId: string) {
    return this.repo.find({ where: { organization_id: orgId, deleted_at: IsNull() }, order: { full_name: 'ASC' }, select: ['id', 'full_name', 'email', 'phone', 'employee_code', 'status', 'avatar_url'] });
  }

  async findOne(id: string) {
    return this.repo.findOne({ where: { id, deleted_at: IsNull() } });
  }
}

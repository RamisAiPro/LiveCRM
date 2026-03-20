import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { UserEntity } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity) private usersRepo: Repository<UserEntity>,
    private jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.usersRepo.findOne({
      where: { email, deleted_at: IsNull() },
      relations: ['organization'],
    });
    if (!user) throw new UnauthorizedException('Неверный email или пароль');
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new UnauthorizedException('Неверный email или пароль');

    const rolesRaw = await this.usersRepo.query(
      `SELECT r.code, r.name, r.permissions FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = $1`,
      [user.id],
    );
    const locationsRaw = await this.usersRepo.query(
      `SELECT l.id, l.name, ul.is_default FROM user_locations ul JOIN locations l ON l.id = ul.location_id WHERE ul.user_id = $1`,
      [user.id],
    );

    const payload = {
      sub: user.id,
      email: user.email,
      fullName: user.full_name,
      organizationId: user.organization_id,
      roles: rolesRaw.map((r: any) => r.code),
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        organizationId: user.organization_id,
        organizationName: user.organization?.name,
        roles: rolesRaw,
        locations: locationsRaw,
        defaultLocationId: locationsRaw.find((l: any) => l.is_default)?.id || locationsRaw[0]?.id,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.usersRepo.findOne({
      where: { id: userId },
      relations: ['organization'],
    });
    if (!user) throw new UnauthorizedException();

    const rolesRaw = await this.usersRepo.query(
      `SELECT r.id, r.code, r.name, r.permissions FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = $1`,
      [userId],
    );
    const locationsRaw = await this.usersRepo.query(
      `SELECT l.id, l.name, l.city, ul.is_default FROM user_locations ul JOIN locations l ON l.id = ul.location_id WHERE ul.user_id = $1`,
      [userId],
    );

    return {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      avatarUrl: user.avatar_url,
      organizationId: user.organization_id,
      organizationName: user.organization?.name,
      roles: rolesRaw,
      locations: locationsRaw,
      defaultLocationId: locationsRaw.find((l: any) => l.is_default)?.id || locationsRaw[0]?.id,
    };
  }
}

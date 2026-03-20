import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

const ROLE_ALIASES: Record<string, string[]> = {
  owner: ['owner', 'admin', 'supervisor'],
  director: ['director', 'supervisor', 'admin'],
  marketer: ['marketer', 'analyst', 'admin'],
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userRoles = Array.isArray(request.user?.roles) ? request.user.roles : [];
    const expandedRoles = new Set<string>();
    for (const role of userRoles) {
      expandedRoles.add(role);
      for (const [alias, variants] of Object.entries(ROLE_ALIASES)) {
        if (variants.includes(role)) expandedRoles.add(alias);
      }
    }

    const allowed = requiredRoles.some((role) => expandedRoles.has(role));
    if (!allowed) {
      throw new ForbiddenException('Недостаточно прав для выполнения операции');
    }
    return true;
  }
}

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiRole } from 'src/db/entities/api-key.entity';
import { ApiKeyRepository } from 'src/db/repository';
import { hashKey } from './serives/api-key.service';

export const Roles = (...roles: ApiRole[]) => SetMetadata('roles', roles);
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly apiKeysRepo: ApiKeyRepository,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const key = request.headers['x-api-key'];
    const found =
      typeof key === 'string' &&
      (await this.apiKeysRepo.findActive(hashKey(key)));

    if (!found) throw new UnauthorizedException('Invalid API key');

    const allowed = this.reflector.getAllAndOverride<ApiRole[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]) ?? ['admin']; // admin only unless stated
    if (!allowed.includes(found.role)) throw new ForbiddenException();
    request.apiKey = found;
    return true;
  }
}

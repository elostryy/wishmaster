import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserType } from '../types';
import { AuthenticatedRequest } from './jwt-auth.guard';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserType[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { user } = request;

    // FBI mutations must look like the resource does not exist
    if (user.type === UserType.FBI) {
      const method = request.method.toUpperCase();
      if (method === 'POST' || method === 'PUT') {
        throw new NotFoundException();
      }
    }

    if (!requiredRoles.includes(user.type)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}

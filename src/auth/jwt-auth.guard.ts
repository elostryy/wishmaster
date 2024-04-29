import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { verifyToken } from './jwt-auth.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      throw new ForbiddenException('No token provided');
    }

    try {
      const user = verifyToken(token);
      console.log(user);
      if (user && requiredRoles.includes(user.role)) {
        return true;
      } else {
        throw new ForbiddenException('Insufficient role');
      }
    } catch (error) {
      throw new ForbiddenException('Invalid token or role');
    }
  }
}

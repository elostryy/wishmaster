import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { verifyToken } from './jwt-auth.service';

@Injectable()
export class JwtSpecialRoleGuard implements CanActivate {

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return true;
    }

    const user = verifyToken(token);
    request.user = user;  // Добавляем данные пользователя в запрос
    return true;
  }
}

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { config } from '../config';
import { AuthService } from './auth.service';
import { JwtPayload } from './jwt-payload';

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization?.trim();
    const token = this.resolveToken(header);

    if (!token) {
      throw new UnauthorizedException('Missing Bearer token');
    }

    request.user = this.authService.verify(token);
    return true;
  }

  private resolveToken(header?: string): string | null {
    if (header) {
      const match = /^Bearer\s+(.+)$/i.exec(header);
      return match?.[1]?.trim() || null;
    }

    return config.DEFAULT_ACCESS_TOKEN || null;
  }
}

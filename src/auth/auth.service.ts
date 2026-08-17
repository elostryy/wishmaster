import { Injectable, UnauthorizedException } from '@nestjs/common';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { JwtPayload } from './jwt-payload';

@Injectable()
export class AuthService {
  sign(payload: JwtPayload): string {
    return jwt.sign(payload, config.JWT_SECRET);
  }

  verify(token: string): JwtPayload {
    try {
      return jwt.verify(token, config.JWT_SECRET) as JwtPayload;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Req,
  UseGuards,
  forwardRef,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UsersService } from '../users/users.service';
import { UserType } from '../types';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AuthenticatedRequest, JwtAuthGuard } from './jwt-auth.guard';
import { JwtPayload } from './jwt-payload';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
  ) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: AuthenticatedRequest): JwtPayload {
    return req.user;
  }

  @Post('login')
  async login(@Body() body: LoginDto): Promise<{ accessToken: string }> {
    if (!body?.username?.trim()) {
      throw new BadRequestException('username is required');
    }

    if (!Object.values(UserType).includes(body.type)) {
      throw new BadRequestException(
        `type must be one of: ${Object.values(UserType).join(', ')}`,
      );
    }

    const username = body.username.trim();
    const existing = await this.usersService.findByUsername(username);

    const accessToken = this.authService.sign({
      sub: existing?.id ?? randomUUID(),
      username: existing?.username ?? username,
      type: existing?.type ?? body.type,
    });

    return { accessToken };
  }
}

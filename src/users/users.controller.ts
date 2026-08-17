import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import { AuthService } from '../auth/auth.service';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JwtPayload } from '../auth/jwt-payload';
import { User } from '../types';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ): Promise<void> {
    const accept = req.headers.accept || '';

    if (accept.includes('text/html')) {
      res.sendFile(join(process.cwd(), 'public', 'users.html'));
      return;
    }

    const users = await this.usersService.findAll(req.user);
    res.json(users);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const accept = req.headers.accept || '';

    if (accept.includes('text/html')) {
      res.sendFile(join(process.cwd(), 'public', 'user.html'));
      return;
    }

    const user = await this.usersService.findOne(req.user, id);
    res.json(user);
  }

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() body: CreateUserDto,
  ): Promise<{ user: User; accessToken: string }> {
    const actor = this.tryGetActor(req);
    return this.usersService.create(body, actor);
  }

  private tryGetActor(req: AuthenticatedRequest): JwtPayload | null {
    const header = req.headers.authorization?.trim();
    if (!header) {
      return null;
    }

    const match = /^Bearer\s+(.+)$/i.exec(header);
    if (!match?.[1]) {
      return null;
    }

    try {
      return this.authService.verify(match[1].trim());
    } catch {
      return null;
    }
  }
}

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { readFileSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { JwtPayload } from '../auth/jwt-payload';
import { AuthService } from '../auth/auth.service';
import { FbiService } from '../fbi/fbi.service';
import { User, UserType } from '../types';
import { CreateUserDto } from './dto/create-user.dto';
import { UserEntity } from './user.schema';

interface BannedFile {
  names: string[];
}

@Injectable()
export class UsersService {
  private readonly bannedNames: Set<string>;

  constructor(
    @InjectModel(UserEntity.name)
    private readonly userModel: Model<UserEntity>,
    private readonly fbiService: FbiService,
    private readonly authService: AuthService,
  ) {
    const banned = JSON.parse(
      readFileSync(join(process.cwd(), 'data', 'banned.json'), 'utf8'),
    ) as BannedFile;
    this.bannedNames = new Set(banned.names.map((name) => name.toLowerCase()));
  }

  async findAll(actor: JwtPayload): Promise<User[]> {
    if (actor.type === UserType.FBI) {
      return this.fbiService.getUsers();
    }

    if (actor.type !== UserType.ADMIN) {
      throw new ForbiddenException('Only admin can list users');
    }

    const users = await this.userModel.find().lean().exec();
    return users.map((user) => this.toUser(user));
  }

  async findOne(actor: JwtPayload, id: string): Promise<User> {
    if (actor.type === UserType.FBI) {
      return this.fbiService.getUser(id);
    }

    const isAdmin = actor.type === UserType.ADMIN;
    const isSelf = actor.sub === id;

    if (!isAdmin && !isSelf) {
      throw new ForbiddenException('Not allowed to view this user');
    }

    const user = await this.userModel.findOne({ id }).lean().exec();
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    return this.toUser(user);
  }

  async create(
    dto: CreateUserDto,
    actor?: JwtPayload | null,
  ): Promise<{ user: User; accessToken: string }> {
    if (actor?.type === UserType.FBI) {
      throw new NotFoundException();
    }

    this.validateCreateDto(dto);

    const username = dto.username.trim();
    if (this.bannedNames.has(username.toLowerCase())) {
      throw new BadRequestException('Username is banned');
    }

    const existing = await this.userModel.findOne({ username }).lean().exec();
    if (existing) {
      throw new ConflictException('Username already exists');
    }

    const created = await this.userModel.create({
      id: randomUUID(),
      username,
      type: dto.type,
      imgUrl: dto.imgUrl,
      moneySpent: dto.moneySpent ?? 0,
    });

    const user = this.toUser(created.toObject());
    const accessToken = this.authService.sign({
      sub: user.id,
      username: user.username,
      type: user.type,
    });

    return { user, accessToken };
  }

  async findByUsername(username: string): Promise<User | null> {
    const user = await this.userModel.findOne({ username }).lean().exec();
    return user ? this.toUser(user) : null;
  }

  private validateCreateDto(dto: CreateUserDto): void {
    if (!dto?.username?.trim()) {
      throw new BadRequestException('username is required');
    }

    if (!Object.values(UserType).includes(dto.type)) {
      throw new BadRequestException(
        `type must be one of: ${Object.values(UserType).join(', ')}`,
      );
    }

    if (!dto.imgUrl?.trim()) {
      throw new BadRequestException('imgUrl is required');
    }

    if (
      dto.moneySpent !== undefined &&
      (typeof dto.moneySpent !== 'number' || Number.isNaN(dto.moneySpent))
    ) {
      throw new BadRequestException('moneySpent must be a number');
    }
  }

  private toUser(doc: User): User {
    return {
      id: doc.id,
      username: doc.username,
      type: doc.type,
      moneySpent: doc.moneySpent,
      imgUrl: doc.imgUrl,
    };
  }
}

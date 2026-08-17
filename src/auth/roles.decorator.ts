import { SetMetadata } from '@nestjs/common';
import { UserType } from '../types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserType[]): ReturnType<typeof SetMetadata> =>
  SetMetadata(ROLES_KEY, roles);

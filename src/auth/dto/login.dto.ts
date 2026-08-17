import { UserType } from '../../types';

export class LoginDto {
  username!: string;

  type!: UserType;
}

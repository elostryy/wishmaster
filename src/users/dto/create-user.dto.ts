import { UserType } from '../../types';

export class CreateUserDto {
  username!: string;

  type!: UserType;

  imgUrl!: string;

  moneySpent?: number;
}

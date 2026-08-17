import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { User, UserType } from '../types';

export type UserDocument = HydratedDocument<UserEntity>;

@Schema({ collection: 'users', versionKey: false })
export class UserEntity implements User {
  @Prop({ required: true, unique: true })
    id!: string;

  @Prop({ required: true, unique: true })
    username!: string;

  @Prop({ required: true, enum: UserType })
    type!: UserType;

  @Prop({ required: true, default: 0 })
    moneySpent!: number;

  @Prop({ required: true })
    imgUrl!: string;
}

export const UserSchema = SchemaFactory.createForClass(UserEntity);

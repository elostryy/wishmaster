import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FbiModule } from '../fbi/fbi.module';
import { UserEntity, UserSchema } from './user.schema';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: UserEntity.name, schema: UserSchema }]),
    FbiModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

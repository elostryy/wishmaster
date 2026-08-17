import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FbiModule } from '../fbi/fbi.module';
import { ProductEntity, ProductSchema } from '../products/product.schema';
import { UserEntity, UserSchema } from '../users/user.schema';
import { OrderEntity, OrderSchema } from './order.schema';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: OrderEntity.name, schema: OrderSchema },
      { name: UserEntity.name, schema: UserSchema },
      { name: ProductEntity.name, schema: ProductSchema },
    ]),
    FbiModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}

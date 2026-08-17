import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FbiModule } from '../fbi/fbi.module';
import { ProductEntity, ProductSchema } from './product.schema';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ProductEntity.name, schema: ProductSchema }]),
    FbiModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}

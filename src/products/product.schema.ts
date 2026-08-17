import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Product } from '../types';

export type ProductDocument = HydratedDocument<ProductEntity>;

@Schema({ collection: 'products', versionKey: false })
export class ProductEntity implements Product {
  @Prop({ required: true, unique: true })
    id!: string;

  @Prop({ required: true, unique: true })
    sku!: string;

  @Prop({ required: true })
    title!: string;

  @Prop({ required: true })
    quantity!: number;

  @Prop({ required: true })
    imgUrl!: string;

  @Prop({ required: true })
    description!: string;

  @Prop({ required: true })
    price!: number;

  @Prop({ required: true, default: false })
    preOrder!: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(ProductEntity);

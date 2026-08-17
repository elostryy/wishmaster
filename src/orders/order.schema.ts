import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Order, OrderStatus } from '../types';

export type OrderDocument = HydratedDocument<OrderEntity>;

@Schema({ collection: 'orders', versionKey: false })
export class OrderEntity implements Order {
  @Prop({ required: true, unique: true })
    id!: string;

  @Prop({ required: true })
    deliveryLocation!: string;

  @Prop({ required: true, enum: OrderStatus, default: OrderStatus.CREATED })
    status!: OrderStatus;

  @Prop({ required: true })
    price!: number;

  @Prop({ required: true, type: [String] })
    products!: string[];

  @Prop({ required: true })
    userId!: string;
}

export const OrderSchema = SchemaFactory.createForClass(OrderEntity);

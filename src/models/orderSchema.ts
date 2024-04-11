import mongoose from 'mongoose';
import { Order, OrderStatus } from 'types';

const { Schema, model } = mongoose;

const orderSchema = new Schema<Order>({
  deliveryLocation: String,
  status: OrderStatus,
  price: Number,
  products: Array,
  userId: String,
});
  
export const OrderModel = model<Order>('OrderModel', orderSchema);
import mongoose from 'mongoose';
import { Order } from '../types';

const { Schema, model } = mongoose;

const orderSchema = new Schema<Order>({
  deliveryLocation: String,
  status: String,
  price: Number,
  products: Array,
  userId: String,
  orderId: String,
});

export const OrderModel = model<Order>('OrderModel', orderSchema);

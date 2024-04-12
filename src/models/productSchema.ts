import mongoose from 'mongoose';
import { Product } from '../types';

const { Schema, model } = mongoose;

const productSchema = new Schema<Product>({
  id: String,
  sku: String,
  title: String,
  quantity: Number,
  imgUrl: String,
  description: String,
  price: Number,
  preOrder: Boolean,
});
  
export const ProductModel = model<Product>('ProductModel', productSchema);
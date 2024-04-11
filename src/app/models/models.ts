import mongoose from 'mongoose';
import { UserType } from 'types';

const { Schema, model } = mongoose;

const userSchema = new Schema({
  id: String,
  username: String,
  type: UserType,
  moneySpent: Number,
  imgUrl: String,
});

export const User = model('User', userSchema);

const productSchema = new Schema({
  id: String,
  sku: String,
  title: String,
  quantity: Number,
  imgUrl: String,
  description: String,
  price: Number,
  preOrder: Boolean,
});
  
export const ProductModel = model('ProductModel', productSchema);
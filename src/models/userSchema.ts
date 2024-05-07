import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema({
  username: String,
  password: String,
  type: String,
  moneySpent: Number,
  imgUrl: String,
});

export const UserModel = model('UserModel', userSchema);

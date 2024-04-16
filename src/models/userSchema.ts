import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema({
  id: String,
  username: String,
  type: String,
  moneySpent: Number,
  imgUrl: String,
});

export const UserModel = model('UserModel', userSchema);

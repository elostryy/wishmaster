import { Injectable } from '@nestjs/common';
import { Order, Product, User } from '../types';
import { ProductModel } from '../models/productSchema';
import { OrderModel } from '../models/orderSchema';
import { UserModel } from '../models/userSchema';
import { downloadImageAsBinary } from '../helpers/downloadImageAsBinary';
import { resizeImage } from '../helpers/resizeImage';

@Injectable()
export class AppService {
  getHealth(): number {
    return 200;
  }

  async getOrders(): Promise<Order[]> {
    try {
      const orders = await OrderModel.find({}).lean();

      return orders as Order[];
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getOrder(orderId: string): Promise<Order> {
    try {
      const order = await OrderModel.findOne({ _id: orderId }).lean();

      return order as Order;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async addOrder(order: Order): Promise<Order> {
    try {
      const newOrder = await new OrderModel({
        deliveryLocation: order.deliveryLocation,
        status: order.status,
        price: order.price,
        products: order.products,
      }).save();
      console.log(newOrder.orderId + ' saved to product collection.');

      return newOrder;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getProducts(): Promise<Product[]> {
    try {
      const products = await ProductModel.find({}).lean();

      return products as Product[];
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getProduct(pruductId: string): Promise<Product> {
    try {
      const product = await ProductModel.findOne({ _id: pruductId }).lean();

      return product as Product;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async addProduct(product: Product): Promise<Product> {
    try {
      const newProduct = await new ProductModel({
        sku: product.sku,
        title: product.title,
        quantity: product.quantity,
        imgUrl: product.imgUrl,
        description: product.description,
        price: product.price,
        preOrder: product.preOrder,
      }).save();
      console.log(newProduct.id + ' saved to product collection.');

      return newProduct;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getProductImage(id: string): Promise<Buffer> {
    try {
      const product = await ProductModel.findOne({ _id: id }).lean();

      if (product !== null) {
        const productImage = await downloadImageAsBinary(product.imgUrl);

        return await resizeImage(180, 180, productImage);
      } else {
        throw new Error('Product cannot be null');
      }
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getUsers(): Promise<User[]> {
    try {
      const users = await UserModel.find({}).lean();

      return users as User[];
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getUser(id: string): Promise<User> {
    try {
      const user = await UserModel.findOne({ _id: id }).lean();

      return user as User;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }
}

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
      const orders = await OrderModel.findOne({ orderId: orderId }).lean();

      return orders as unknown as Order;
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
        userId: order.userId,
        orderId: order.orderId,
      }).save();
      console.log(newOrder.orderId + ' saved to product collection.');

      return newOrder;
    } catch (err) {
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
      const product = await ProductModel.findOne({ id: pruductId }).lean();

      return product as unknown as Product;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async addProduct(product: Product): Promise<Product> {
    try {
      const newProduct = await new ProductModel({
        id: product.id,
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
      throw err;
    }
  }

  async getProductImage(id: string): Promise<Buffer> {
    try {
      const product = await ProductModel.findOne({ id: id }).lean();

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
      const user = await UserModel.findOne({ id: id }).lean();

      return user as User;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }
}

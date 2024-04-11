import { Injectable } from '@nestjs/common';
import { Order, Product } from '../types';
import { ProductModel } from '../models/productSchema';
import { OrderModel } from '../models/orderSchema';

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
      const product = await ProductModel.find({id: pruductId}).lean();

      return product as unknown as Product;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async addProduct(product: Product): Promise<Product> {
    try {
      const newProduct = new ProductModel({
        id: product.id,
        sku: product.sku,
        title: product.title,
        quantity: product.quantity,
        imgUrl: product.imgUrl,
        description: product.description,
        price: product.price,
        preOrder: product.preOrder,
      });
      console.log(newProduct.id + ' saved to product collection.');

      return newProduct;
    } catch(err) {
      throw err;
    }
  }
}

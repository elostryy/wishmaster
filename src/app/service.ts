import { Injectable } from '@nestjs/common';
import { Order, Product } from '../types';
import { mockedOrders, mockedProducts } from './mocks';

@Injectable()
export class AppService {
  getHealth(): number {
    return 200;
  }

  getOrders(): Array<Order> {
    return mockedOrders;
  }

  getProducts(): Array<Product> {
    return mockedProducts;
  }

  getProduct(pruductId: string): Product {
    const products = this.getProducts();

    const currentProduct = products.find(product => product.id === pruductId);

    if (currentProduct === undefined) {
      throw new Error('Product not found');
    }

    return currentProduct;
  }
}

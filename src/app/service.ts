import { Injectable } from '@nestjs/common';
import { Order, Product } from '../types';
import { mockedOrders, mockedProducts } from './mocks';
import { ProductModel } from './models';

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

  addProduct(product: Product): Product {
    console.log(product);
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
    
    newProduct.save().then((response) => {
      console.log(response + ' saved to users collection.');
    }).catch((err) => {
      console.error(err);
    });
    return product;
  }
}

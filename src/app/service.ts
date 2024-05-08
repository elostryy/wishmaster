import { Injectable } from '@nestjs/common';
import { FakeProduct, Login, Order, Product, User } from '../types';
import { ProductModel } from '../models/productSchema';
import { OrderModel } from '../models/orderSchema';
import { UserModel } from '../models/userSchema';
import { downloadImageAsBinaryStream } from '../helpers/downloadImageAsBinary';
import { resizeImageStream } from '../helpers/resizeImage';
import { Transform } from 'stream';
import bcrypt from 'bcrypt';
import { generateToken } from '../auth/jwt-auth.service';

@Injectable()
export class AppService {
  getHealth(): number {
    return 200;
  }

  async getOrders(): Promise<Order[]> {
    try {
      const orders: Order[] = await OrderModel.find({}).lean();

      return orders;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getOrder(orderId: string): Promise<Order> {
    try {
      const order: Order | null = await OrderModel.findOne({ _id: orderId }).lean();
      if (!order) {
        throw new Error('Order not found!');
      }

      return order;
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
      const products: Product[] = await ProductModel.find({}).lean();

      return products;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getFakeProducts(): Promise<FakeProduct[]> {
    try {
      let products: FakeProduct[] = [];
      await fetch('https://dummyjson.com/products')
        .then((data => data.json()))
        .then(data => {
          products = data.products;
        });

      return products;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getProduct(pruductId: string): Promise<Product> {
    try {
      const product: Product | null = await ProductModel.findOne({ _id: pruductId }).lean();
      if (!product) {
        throw new Error('Product not found!');
      }

      return product;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getFakeProduct(pruductId: string): Promise<FakeProduct> {
    try {
      let product: FakeProduct = {
        id: 0,
        title: '',
        description: '',
        discountPercentage: 0,
        rating: 0,
        stock: 0,
        brand: '',
        category: '',
        thumbnail: '',
        price: 0,
        images: []
      };

      await fetch(`https://dummyjson.com/products/${pruductId}`)
        .then((data => data.json()))
        .then(data => {
          product = data;
        });

      return product;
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

  async getProductImageStream(id: string): Promise<Transform> {
    try {
      const imageWidth = 180;
      const imageHeight = 180;
      const product = await ProductModel.findOne({ _id: id }).lean();

      if (!product) {
        throw new Error('Product not found');
      }
      const productImageStream = downloadImageAsBinaryStream(product.imgUrl);
      const resizedImage = resizeImageStream(imageWidth, imageHeight, productImageStream);

      return resizedImage;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getUsers(): Promise<User[]> {
    try {
      const users: User[] = await UserModel.find({}).lean();

      return users;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async getUser(id: string): Promise<User> {
    try {
      const user: User | null = await UserModel.findOne({ _id: id }).lean();
      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (err) {
      console.error('Error:', err);
      throw err;
    }
  }

  async addUser(user: User): Promise<User> {
    try {
      const hashedPassword = await bcrypt.hash(user.password, 1000);
  
      const newUser = await new UserModel({
        username: user.username,
        password: hashedPassword,
        type: user.type,
        moneySpent: user.moneySpent,
        imgUrl: user.imgUrl,
      }).save();
      console.log(newUser.id + ' saved to user collection.');

      return newUser as User;
    } catch (err) {
      console.error('Error:', err); 
      throw err;
    }
  }

  async login(login: Login): Promise<string> {
    try {
      const user: User | null = await UserModel.findOne({ username: login.username }).lean();
      
      if (user) {
        const passwordIsValid = await bcrypt.compare(login.password, user.password);

        if (passwordIsValid) {
          const token = generateToken({ username: user.username, role: user.type });

          return token;
        } else {
          throw new Error('Password incorrect'); 
        }
      } else {
        throw new Error('User not found'); 
      }
    } catch (err) {
      console.error('Error:', err); 
      throw err;
    }
  }
}

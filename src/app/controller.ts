import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { AppService } from './service';
import { Order, Product, User } from '../types';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {
    this.appService = appService;
  }

  @Get('/health')
  getHealth(): number {
    return this.appService.getHealth();
  }

  @Get('/orders')
  async getOrders(): Promise<Order[]> {
    return this.appService.getOrders();
  }

  @Get('/orders/:id')
  async getOrder(@Param('id') id: string): Promise<Order> {
    return this.appService.getOrder(id);
  }

  @Post('/orders')
  async addOrder(@Body() createOrderDto: Order): Promise<Order> {
    return this.appService.addOrder(createOrderDto);
  }

  @Get('/products')
  async getProducts(): Promise<Product[]> {
    return this.appService.getProducts();
  }

  @Get('/products/:id')
  async getProduct(@Param('id') id: string): Promise<Product> {
    return this.appService.getProduct(id);
  }

  @Get('/products/image/:id')
  async getProductImage(@Param('id') id: string): Promise<string> {
    return this.appService.getProductImage(id);
  }


  @Post('/products')
  async addProduct(@Body() createProductDto: Product): Promise<Product> {
    return this.appService.addProduct(createProductDto);
  }

  @Get('/users')
  async getusers(): Promise<User[]> {
    return this.appService.getUsers();
  }
}

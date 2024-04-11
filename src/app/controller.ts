import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { AppService } from './service';
import { Order, Product } from '../types';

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

  @Get('/products')
  async getProducts(): Promise<Product[]> {
    return this.appService.getProducts();
  }

  @Get('/products/:id')
  async getProduct(@Param('id') id: string): Promise<Product> {
    return this.appService.getProduct(id);
  }

  @Post('/products')
  async addProduct(@Body() createProductDto: Product): Promise<Product> {
    return this.appService.addProduct(createProductDto);
  }
}

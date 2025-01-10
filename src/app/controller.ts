import { Controller, Get } from '@nestjs/common';
import { AppService } from './service';
import { Order } from '../types';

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
  getOrders(): Array<Order> {
    return this.appService.getOrders();
  }
}

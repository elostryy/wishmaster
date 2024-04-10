import { Injectable } from '@nestjs/common';
import { Order, OrderStatus } from '../types';

@Injectable()
export class AppService {
  getHealth(): number {
    return 200;
  }

  getOrders(): Array<Order> {
    return [
      {
        deliveryLocation: 'Munich',
        status: OrderStatus.CREATED,
        price: 20,
        products: ['pruduct'],
        userId: '1263',
      }
    ];
  }
}

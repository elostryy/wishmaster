import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth(): number {
    return 200;
  }

  getRoot(): Record<string, unknown> {
    return {
      name: 'wishmaster',
      status: 'ok',
      endpoints: {
        shop: 'GET / or GET /shop',
        usersPage: 'GET /users (HTML table in browser)',
        ordersPage: 'GET /orders (HTML table in browser)',
        health: 'GET /health',
        login: 'POST /auth/login',
        me: 'GET /auth/me',
        users: {
          list: 'GET /users (admin or FBI)',
          one: 'GET /users/:id (admin, self, or FBI; HTML in browser)',
          create: 'POST /users',
        },
        orders: {
          list: 'GET /orders (admin or FBI)',
          create: 'POST /orders (existing user)',
          updateStatus: 'PUT /orders/:id/status (admin)',
          one: 'GET /orders/:id (admin, owner, or FBI; HTML in browser)',
        },
        products: {
          list: 'GET /products',
          create: 'POST /products (admin)',
          one: 'GET /products/:id',
          image: 'GET /products/:id/image',
        },
      },
    };
  }
}

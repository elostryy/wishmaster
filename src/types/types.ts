export enum UserType {
  FBI = 'FBI',
  ADMIN = 'admin',
  BUYER = 'buyer',
}

export enum OrderStatus {
  CREATED = 'CREATED',
  IN_PROGRESS = 'IN_PROGRESS',
  DELIVERED = 'DELIVERED',
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  quantity: number;
  imgUrl: string;
  description: string;
  price: number;
  preOrder: boolean;
}

export interface User {
  id: string;
  username: string;
  type: UserType;
  moneySpent: number;
  imgUrl: string;
}

export interface Order {
  deliveryLocation: string;
  status: OrderStatus;
  price: number;
  products: string[]; // product SKUs
  userId: string;
  orderId: string;
}

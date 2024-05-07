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
  sku: string;
  title: string;
  quantity: number;
  imgUrl: string;
  description: string;
  price: number;
  preOrder: boolean;
}

export interface FakeProduct {
  id: number;
  title: string;
  description: string;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  price: number;
  images: string[];
}

export interface User {
  username: string;
  password: string;
  type: UserType;
  moneySpent: number;
  imgUrl: string;
}

export interface Order {
  deliveryLocation: string;
  status: OrderStatus;
  price: number;
  products: string[]; // product SKUs
  orderId: string;
}

export interface Login {
  username: string;
  password: string;
}

import { Order, OrderStatus, Product } from '../types';

export const mockedOrders: Array<Order> = [
  {
    deliveryLocation: 'Munich',
    status: OrderStatus.CREATED,
    price: 20,
    products: ['123'],
    userId: '1263',
    orderId: '1263',
  },
  {
    deliveryLocation: 'Munich',
    status: OrderStatus.CREATED,
    price: 35,
    products: ['124'],
    userId: '1264',
    orderId: '1264',
  }
];

export const mockedProducts: Array<Product> = [
  {
    id: '123',
    sku: '123',
    title: 'Weed',
    quantity: 10,
    imgUrl: 'https://en.wikipedia.org/wiki/File:Hampa_Cannabis_sativa_L._(n%C3%A4rbild).jpg',
    description: 'Cannabis,[a] also known as marijuana[b] or weed among other names, is a psychoactive drug from the cannabis plant.',
    price: 5,
    preOrder: false,
  },
  {
    id: '124',
    sku: '124',
    title: 'White Powder',
    quantity: 16,
    imgUrl: 'https://en.wikipedia.org/wiki/File:Hampa_Cannabis_sativa_L._(n%C3%A4rbild).jpg',
    description: 'Cocaine (from French: cocaïne, is a tropane alkaloid that acts as a central nervous system stimulant.',
    price: 50,
    preOrder: false,
  }
];

import { Injectable, NotFoundException } from '@nestjs/common';
import { config } from '../config';
import { Order, OrderStatus, Product, User, UserType } from '../types';

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

interface DummyProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  stock: number;
  sku: string;
  thumbnail: string;
  images?: string[];
}

interface DummyProductsResponse {
  products: DummyProduct[];
}

interface DummyUser {
  id: number;
  username: string;
  image: string;
  role?: string;
}

interface DummyUsersResponse {
  users: DummyUser[];
}

interface DummyCartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
}

interface DummyCart {
  id: number;
  products: DummyCartProduct[];
  total: number;
  discountedTotal: number;
  userId: number;
}

interface DummyCartsResponse {
  carts: DummyCart[];
}

@Injectable()
export class FbiService {
  private readonly cache = new Map<string, CacheEntry<unknown>>();

  async getProducts(): Promise<Product[]> {
    const data = await this.fetchCached<DummyProductsResponse>('/products');
    return data.products.map((item) => this.mapProduct(item));
  }

  async getProduct(id: string): Promise<Product> {
    const data = await this.fetchCached<DummyProduct>(`/products/${id}`);
    if (!data || (data as unknown as { message?: string }).message) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return this.mapProduct(data);
  }

  async getProductImage(id: string): Promise<Buffer> {
    const product = await this.getProduct(id);
    const response = await fetch(product.imgUrl);

    if (!response.ok) {
      throw new NotFoundException(`Image for product ${id} not found`);
    }

    return Buffer.from(await response.arrayBuffer());
  }

  async getUsers(): Promise<User[]> {
    const data = await this.fetchCached<DummyUsersResponse>('/users');
    return data.users.map((item) => this.mapUser(item));
  }

  async getUser(id: string): Promise<User> {
    const data = await this.fetchCached<DummyUser>(`/users/${id}`);
    if (!data || (data as unknown as { message?: string }).message) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return this.mapUser(data);
  }

  async getOrders(): Promise<Order[]> {
    const data = await this.fetchCached<DummyCartsResponse>('/carts');
    return data.carts.map((item) => this.mapOrder(item));
  }

  async getOrder(id: string): Promise<Order> {
    const data = await this.fetchCached<DummyCart>(`/carts/${id}`);
    if (!data || (data as unknown as { message?: string }).message) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return this.mapOrder(data);
  }

  private mapProduct(item: DummyProduct): Product {
    return {
      id: String(item.id),
      sku: item.sku,
      title: item.title,
      quantity: item.stock,
      imgUrl: item.thumbnail || item.images?.[0] || '',
      description: item.description,
      price: item.price,
      preOrder: item.stock === 0,
    };
  }

  private mapUser(item: DummyUser): User {
    return {
      id: String(item.id),
      username: item.username,
      type: this.mapUserType(item.role),
      moneySpent: 0,
      imgUrl: item.image || '',
    };
  }

  private mapOrder(item: DummyCart): Order {
    return {
      id: String(item.id),
      deliveryLocation: 'DummyJSON warehouse',
      status: OrderStatus.CREATED,
      price: item.discountedTotal ?? item.total,
      products: (item.products || []).map((product) => String(product.id)),
      userId: String(item.userId),
    };
  }

  private mapUserType(role?: string): UserType {
    if (role === 'admin') {
      return UserType.ADMIN;
    }
    return UserType.BUYER;
  }

  private async fetchCached<T>(path: string): Promise<T> {
    const cached = this.cache.get(path);
    const now = Date.now();

    if (cached && cached.expiresAt > now) {
      return cached.value as T;
    }

    const response = await fetch(`${config.DUMMY_JSON_URL}${path}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new NotFoundException();
      }
      throw new Error(`DummyJSON request failed: ${response.status}`);
    }

    const value = (await response.json()) as T;
    this.cache.set(path, {
      value,
      expiresAt: now + config.FBI_CACHE_TTL_MS,
    });

    return value;
  }
}

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { JwtPayload } from '../auth/jwt-payload';
import { FbiService } from '../fbi/fbi.service';
import { ProductEntity } from '../products/product.schema';
import { Order, OrderStatus, UserType } from '../types';
import { UserEntity } from '../users/user.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderEntity } from './order.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(OrderEntity.name)
    private readonly orderModel: Model<OrderEntity>,
    @InjectModel(UserEntity.name)
    private readonly userModel: Model<UserEntity>,
    @InjectModel(ProductEntity.name)
    private readonly productModel: Model<ProductEntity>,
    private readonly fbiService: FbiService,
  ) {}

  async findAll(actor: JwtPayload): Promise<Order[]> {
    if (actor.type === UserType.FBI) {
      return this.fbiService.getOrders();
    }

    if (actor.type !== UserType.ADMIN) {
      throw new ForbiddenException('Only admin can list orders');
    }

    const orders = await this.orderModel.find().lean().exec();
    return orders.map((order) => this.toOrder(order));
  }

  async findOne(actor: JwtPayload, id: string): Promise<Order> {
    if (actor.type === UserType.FBI) {
      return this.fbiService.getOrder(id);
    }

    const order = await this.orderModel.findOne({ id }).lean().exec();
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }

    const isAdmin = actor.type === UserType.ADMIN;
    const isOwner = actor.sub === order.userId;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('Not allowed to view this order');
    }

    return this.toOrder(order);
  }

  async create(actor: JwtPayload, dto: CreateOrderDto): Promise<Order> {
    if (actor.type === UserType.FBI) {
      throw new NotFoundException();
    }

    const user = await this.userModel.findOne({ id: actor.sub }).lean().exec();
    if (!user) {
      throw new UnauthorizedException('Order requires an existing user account');
    }

    this.validateCreateDto(dto);

    const uniqueSkus = [...new Set(dto.products.map((sku) => sku.trim()))];
    const products = await this.productModel
      .find({ sku: { $in: uniqueSkus } })
      .lean()
      .exec();

    if (products.length !== uniqueSkus.length) {
      throw new BadRequestException('One or more product SKUs do not exist');
    }

    const created = await this.orderModel.create({
      id: randomUUID(),
      deliveryLocation: dto.deliveryLocation.trim(),
      status: OrderStatus.CREATED,
      price: dto.price,
      products: uniqueSkus,
      userId: user.id,
    });

    await this.userModel
      .updateOne({ id: user.id }, { $inc: { moneySpent: dto.price } })
      .exec();

    return this.toOrder(created.toObject());
  }

  async updateStatus(
    actor: JwtPayload,
    id: string,
    dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    if (actor.type === UserType.FBI) {
      throw new NotFoundException();
    }

    if (actor.type !== UserType.ADMIN) {
      throw new ForbiddenException('Only admin can update order status');
    }

    if (!Object.values(OrderStatus).includes(dto.status)) {
      throw new BadRequestException(
        `status must be one of: ${Object.values(OrderStatus).join(', ')}`,
      );
    }

    const order = await this.orderModel
      .findOneAndUpdate({ id }, { status: dto.status }, { new: true })
      .lean()
      .exec();

    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }

    return this.toOrder(order);
  }

  private validateCreateDto(dto: CreateOrderDto): void {
    if (!dto?.deliveryLocation?.trim()) {
      throw new BadRequestException('deliveryLocation is required');
    }

    if (!Array.isArray(dto.products) || dto.products.length === 0) {
      throw new BadRequestException('products must be a non-empty array of SKUs');
    }

    if (dto.products.some((sku) => typeof sku !== 'string' || !sku.trim())) {
      throw new BadRequestException('each product SKU must be a non-empty string');
    }

    if (typeof dto.price !== 'number' || Number.isNaN(dto.price) || dto.price < 0) {
      throw new BadRequestException('price must be a non-negative number');
    }
  }

  private toOrder(doc: Order): Order {
    return {
      id: doc.id,
      deliveryLocation: doc.deliveryLocation,
      status: doc.status,
      price: doc.price,
      products: doc.products,
      userId: doc.userId,
    };
  }
}

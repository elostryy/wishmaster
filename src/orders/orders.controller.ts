import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Order, UserType } from '../types';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  async findAll(
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ): Promise<void> {
    const accept = req.headers.accept || '';

    if (accept.includes('text/html')) {
      res.sendFile(join(process.cwd(), 'public', 'orders.html'));
      return;
    }

    const orders = await this.ordersService.findAll(req.user);
    res.json(orders);
  }

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() body: CreateOrderDto,
  ): Promise<Order> {
    return this.ordersService.create(req.user, body);
  }

  @Put(':id/status')
  @Roles(UserType.ADMIN)
  updateStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateOrderStatusDto,
  ): Promise<Order> {
    return this.ordersService.updateStatus(req.user, id, body);
  }

  @Get(':id')
  async findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const accept = req.headers.accept || '';

    if (accept.includes('text/html')) {
      res.sendFile(join(process.cwd(), 'public', 'order.html'));
      return;
    }

    const order = await this.ordersService.findOne(req.user, id);
    res.json(order);
  }
}

import { Controller, Get, Param, Post, Body, Res, Req, SetMetadata, UseGuards, createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Response, Request } from 'express';
import { AppService } from './service';
import { Login, Order, Product, User, FakeProduct } from '../types';
import { RolesGuard } from '../auth/jwt-roles.guard';
import { JwtSpecialRoleGuard } from '../auth/jwt-special-role.guard';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);

export const GetUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  }
);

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

  @Get('/orders/:id')
  async getOrder(@Param('id') id: string): Promise<Order> {
    return this.appService.getOrder(id);
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Post('/orders')
  async addOrder(@Body() createOrderDto: Order): Promise<Order> {
    return this.appService.addOrder(createOrderDto);
  }

  @UseGuards(JwtSpecialRoleGuard)
  @Get('/products')
  async getProducts(@Req() req: Request, @GetUser() user: User): Promise<Product[] | FakeProduct[]> {
    if (user?.type === 'FBI') {
      return this.appService.getFakeProducts();
    }

    return this.appService.getProducts();
  }

  @UseGuards(JwtSpecialRoleGuard)
  @Get('/products/:id')
  async getProduct(@Req() req: Request, @GetUser() user: User, @Param('id') id: string): Promise<Product | FakeProduct> {
    if (user?.type === 'FBI') {
      return this.appService.getFakeProduct(id);
    }

    return this.appService.getProduct(id);
  }

  @Get('/products/:id/image')
  async getProductImage(@Param('id') id: string, @Res() res: Response): Promise<void> {
    try {
      const imageStream = await this.appService.getProductImageStream(id);

      res.setHeader('Content-Type', 'image/jpeg');

      imageStream.pipe(res);
    } catch (error) {
      console.error('Failed to retrieve the image:', error);
      res.status(404).send('Image not found');
    }
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Post('/products')
  async addProduct(@Body() createProductDto: Product): Promise<Product> {
    return this.appService.addProduct(createProductDto);
  }

  @Get('/users')
  async getusers(): Promise<User[]> {
    return this.appService.getUsers();
  }

  @Get('/users/:id')
  async getUser(@Param('id') id: string): Promise<User> {
    return this.appService.getUser(id);
  }

  @Post('/users')
  async addUser(@Body() createUserDto: User): Promise<User> {
    return this.appService.addUser(createUserDto);
  }

  @Post('/login')
  async login(@Body() createLoginDto: Login): Promise<string> {
    return this.appService.login(createLoginDto);
  }
}

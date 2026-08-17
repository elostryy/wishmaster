import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import { AppService } from './service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {
    this.appService = appService;
  }

  @Get()
  getShop(@Res() res: Response): void {
    res.sendFile(join(process.cwd(), 'public', 'shop.html'));
  }

  @Get('/shop')
  getShopAlias(@Res() res: Response): void {
    res.sendFile(join(process.cwd(), 'public', 'shop.html'));
  }

  @Get('/product')
  getProductPage(@Res() res: Response): void {
    res.sendFile(join(process.cwd(), 'public', 'product.html'));
  }

  @Get('/api')
  getRoot(): Record<string, unknown> {
    return this.appService.getRoot();
  }

  @Get('/health')
  getHealth(): number {
    return this.appService.getHealth();
  }
}

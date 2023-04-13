import { Controller, Get } from '@nestjs/common';
import { AppService } from './service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {
    this.appService = appService;
  }

  @Get('/health')
  getHealth(): number {
    return this.appService.getHealth();
  }
}

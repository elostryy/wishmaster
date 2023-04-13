import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth(): number {
    return 200;
  }
}

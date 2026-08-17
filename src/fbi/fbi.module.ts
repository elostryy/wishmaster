import { Module } from '@nestjs/common';
import { FbiService } from './fbi.service';

@Module({
  providers: [FbiService],
  exports: [FbiService],
})
export class FbiModule {}

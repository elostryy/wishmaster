import { NestFactory } from '@nestjs/core';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

import { AppModule } from './app/module';
import { config } from './config';

mongoose.connect(config.DBURL);

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', function() {
  console.log("We're connected!");
});

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(config.PORT);
}

bootstrap();

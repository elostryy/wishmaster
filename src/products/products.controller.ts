import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Post,
  Req,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Product, UserType } from '../types';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(@Req() req: AuthenticatedRequest): Promise<Product[]> {
    return this.productsService.findAll(req.user);
  }

  @Post()
  @Roles(UserType.ADMIN)
  create(
    @Req() req: AuthenticatedRequest,
    @Body() body: CreateProductDto,
  ): Promise<Product> {
    return this.productsService.create(req.user, body);
  }

  @Get(':id')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<Product> {
    return this.productsService.findOne(req.user, id);
  }

  @Get(':id/image')
  @Header('Content-Type', 'image/jpeg')
  async getImage(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<StreamableFile> {
    const image = await this.productsService.getImage(req.user, id);
    return new StreamableFile(image);
  }
}

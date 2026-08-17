import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import sharp from 'sharp';
import { JwtPayload } from '../auth/jwt-payload';
import { FbiService } from '../fbi/fbi.service';
import { Product, UserType } from '../types';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductEntity } from './product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(ProductEntity.name)
    private readonly productModel: Model<ProductEntity>,
    private readonly fbiService: FbiService,
  ) {}

  async findAll(user: JwtPayload): Promise<Product[]> {
    if (user.type === UserType.FBI) {
      return this.fbiService.getProducts();
    }

    const products = await this.productModel.find().lean().exec();
    return products.map((product) => this.toProduct(product));
  }

  async findOne(user: JwtPayload, id: string): Promise<Product> {
    if (user.type === UserType.FBI) {
      return this.fbiService.getProduct(id);
    }

    const product = await this.productModel.findOne({ id }).lean().exec();
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }

    return this.toProduct(product);
  }

  async create(user: JwtPayload, dto: CreateProductDto): Promise<Product> {
    if (user.type === UserType.FBI) {
      throw new NotFoundException();
    }

    this.validateCreateDto(dto);

    const created = await this.productModel.create({
      id: randomUUID(),
      ...dto,
    });

    return this.toProduct(created.toObject());
  }

  async getImage(user: JwtPayload, id: string): Promise<Buffer> {
    let imageBuffer: Buffer;

    if (user.type === UserType.FBI) {
      imageBuffer = await this.fbiService.getProductImage(id);
    } else {
      const product = await this.findOne(user, id);
      const response = await fetch(product.imgUrl);

      if (!response.ok) {
        throw new NotFoundException(`Image for product ${id} not found`);
      }

      imageBuffer = Buffer.from(await response.arrayBuffer());
    }

    return sharp(imageBuffer)
      .resize(180, 180, { fit: 'cover', position: 'centre' })
      .jpeg()
      .toBuffer();
  }

  private validateCreateDto(dto: CreateProductDto): void {
    const required: Array<keyof CreateProductDto> = [
      'sku',
      'title',
      'quantity',
      'imgUrl',
      'description',
      'price',
      'preOrder',
    ];

    for (const field of required) {
      if (dto[field] === undefined || dto[field] === null || dto[field] === '') {
        throw new BadRequestException(`Field "${field}" is required`);
      }
    }

    if (typeof dto.quantity !== 'number' || typeof dto.price !== 'number') {
      throw new BadRequestException('quantity and price must be numbers');
    }

    if (typeof dto.preOrder !== 'boolean') {
      throw new BadRequestException('preOrder must be a boolean');
    }
  }

  private toProduct(doc: Product): Product {
    return {
      id: doc.id,
      sku: doc.sku,
      title: doc.title,
      quantity: doc.quantity,
      imgUrl: doc.imgUrl,
      description: doc.description,
      price: doc.price,
      preOrder: doc.preOrder,
    };
  }
}

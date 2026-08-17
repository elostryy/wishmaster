export class CreateProductDto {
  sku!: string;

  title!: string;

  quantity!: number;

  imgUrl!: string;

  description!: string;

  price!: number;

  preOrder!: boolean;
}

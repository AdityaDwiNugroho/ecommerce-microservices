import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadGatewayException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductResponseDto } from './dto/product-response.dto.js';
import { ProductNotFoundException } from '../common/exceptions/product-not-found.exception.js';
import { plainToInstance } from 'class-transformer';

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
  userId?: number;
  createdAt: Date;
}

@Injectable()
export class ProductsService {
  private readonly userServiceUrl =
    process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  private products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      slug: 'laptop',
      price: 15000000,
      stock: 10,
      category: 'electronics',
      description: 'Laptop gaming',
      userId: 1,
      createdAt: new Date(),
    },
    {
      id: 2,
      name: 'Mouse Wireless',
      slug: 'mouse-wireless',
      price: 250000,
      stock: 30,
      category: 'electronics',
      description: 'Mouse ergonomis wireless',
      userId: 1,
      createdAt: new Date(),
    },
  ];
  private nextId = 3;

  private async validateUserExists(userId: number): Promise<void> {
    let response: Response;
    try {
      response = await fetch(`${this.userServiceUrl}/users/${userId}`);
    } catch {
      throw new BadGatewayException(
        'Gagal menghubungi User Service untuk validasi user',
      );
    }

    if (response.status === 404) {
      throw new NotFoundException(
        `User dengan ID ${userId} tidak ditemukan di User Service`,
      );
    }

    if (!response.ok) {
      throw new BadGatewayException(
        `User Service mengembalikan status ${response.status}`,
      );
    }
  }

  async findAll(
    category?: string,
    minPrice?: number,
  ): Promise<ProductResponseDto[]> {
    let filtered = this.products;

    if (category) {
      const target = category.toLowerCase();
      filtered = filtered.filter(
        (p) => p.category?.toLowerCase() === target,
      );
    }

    if (minPrice !== undefined && !Number.isNaN(minPrice)) {
      filtered = filtered.filter((p) => p.price >= minPrice);
    }

    return filtered.map((p) =>
      plainToInstance(ProductResponseDto, p, { excludeExtraneousValues: true }),
    );
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      throw new ProductNotFoundException(id);
    }
    return plainToInstance(ProductResponseDto, product, {
      excludeExtraneousValues: true,
    });
  }

  async create(createProductDto: CreateProductDto): Promise<ProductResponseDto> {
    const existingSlug = this.products.find(
      (p) => p.slug === createProductDto.slug,
    );
    if (existingSlug) {
      throw new ConflictException('Slug produk sudah terdaftar');
    }

    if (createProductDto.userId !== undefined) {
      await this.validateUserExists(createProductDto.userId);
    }

    const product: Product = {
      id: this.nextId++,
      ...createProductDto,
      category: createProductDto.category ?? 'general',
      createdAt: new Date(),
    };
    this.products.push(product);
    return plainToInstance(ProductResponseDto, product, {
      excludeExtraneousValues: true,
    });
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new ProductNotFoundException(id);
    }

    if (
      updateProductDto.slug &&
      updateProductDto.slug !== this.products[index].slug
    ) {
      const slugTaken = this.products.some(
        (p) => p.slug === updateProductDto.slug && p.id !== id,
      );
      if (slugTaken) {
        throw new ConflictException('Slug produk sudah terdaftar');
      }
    }

    this.products[index] = { ...this.products[index], ...updateProductDto };
    return plainToInstance(ProductResponseDto, this.products[index], {
      excludeExtraneousValues: true,
    });
  }

  async remove(id: number): Promise<void> {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new ProductNotFoundException(id);
    }
    this.products.splice(index, 1);
  }
}

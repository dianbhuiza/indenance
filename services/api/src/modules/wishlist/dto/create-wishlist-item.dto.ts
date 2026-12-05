import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { AsDto, CreateWishlistItemPayload } from '@indenance/contracts';

export class CreateWishlistItemDto implements AsDto<CreateWishlistItemPayload> {
  @ApiProperty({ example: 'Auriculares inalámbricos' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: 'https://tienda.example.com/auriculares' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({ example: 150000 })
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ example: 'c1d9d0e3-2f0a-4b2c-8a4e-9f3e2d1a0b0c' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

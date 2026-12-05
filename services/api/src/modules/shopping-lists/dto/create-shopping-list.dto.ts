import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import type { AsDto, CreateShoppingListPayload } from '@indenance/contracts';
import { CreateShoppingListItemDto } from './create-shopping-list-item.dto';

export class CreateShoppingListDto implements AsDto<CreateShoppingListPayload> {
  @ApiProperty({ example: 'Supermercado de la semana' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  favorite?: boolean;

  @ApiPropertyOptional({ type: [CreateShoppingListItemDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateShoppingListItemDto)
  items?: CreateShoppingListItemDto[];
}

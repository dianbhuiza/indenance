import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { AsDto, CreateAccountPayload } from '@indenance/contracts';

export class CreateAccountDto implements AsDto<CreateAccountPayload> {
  @ApiProperty({ example: 'Tarjeta de crédito' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'MXN' })
  @IsString()
  @Matches(/^[A-Z]{3}$/, {
    message: 'currency must be a 3-letter ISO 4217 code (e.g. MXN)',
  })
  currency!: string;

  @ApiPropertyOptional({ example: 50000 })
  @IsOptional()
  @IsInt()
  balance?: number;
}

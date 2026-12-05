import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { AccountKind } from '../../../generated/prisma/client';
import type { AsDto, UpdateAccountPayload } from '@indenance/contracts';

export class UpdateAccountDto implements AsDto<UpdateAccountPayload> {
  @ApiPropertyOptional({ example: 'Tarjeta de crédito' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ example: 'MXN' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{3}$/, {
    message: 'currency must be a 3-letter ISO 4217 code (e.g. MXN)',
  })
  currency?: string;

  @ApiPropertyOptional({ enum: AccountKind })
  @IsOptional()
  @IsEnum(AccountKind)
  kind?: AccountKind;

  @ApiPropertyOptional({ example: 500000 })
  @IsOptional()
  @IsInt()
  @Min(1)
  creditLimit?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(31)
  statementCutoffDay?: number;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(31)
  paymentDueDay?: number;
}

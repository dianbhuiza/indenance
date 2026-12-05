import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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

  @ApiPropertyOptional({ enum: AccountKind, example: AccountKind.DEBIT })
  @IsOptional()
  @IsEnum(AccountKind)
  kind?: AccountKind;

  @ApiPropertyOptional({
    example: 500000,
    description: 'Límite de crédito en centavos (solo cuentas CREDIT)',
  })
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

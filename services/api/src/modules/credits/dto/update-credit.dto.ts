import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { InterestType, Interval } from '../../../generated/prisma/client';
import type { AsDto, UpdateCreditPayload } from '@indenance/contracts';

export class UpdateCreditDto implements AsDto<UpdateCreditPayload> {
  @ApiPropertyOptional({ example: 'Crédito personal' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'c1d9d0e3-2f0a-4b2c-8a4e-9f3e2d1a0b0c' })
  @IsOptional()
  @IsString()
  paymentAccountId?: string;

  @ApiPropertyOptional({ example: 10000 })
  @IsOptional()
  @IsInt()
  @Min(1)
  principal?: number;

  @ApiPropertyOptional({ enum: InterestType })
  @IsOptional()
  @IsEnum(InterestType)
  interestType?: InterestType;

  @ApiPropertyOptional({ example: 12.5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1000)
  interestRate?: number;

  @ApiPropertyOptional({ enum: Interval })
  @IsOptional()
  @IsEnum(Interval)
  compoundingInterval?: Interval;

  @ApiPropertyOptional({ example: 11200 })
  @IsOptional()
  @IsInt()
  @Min(1)
  fixedTotal?: number;

  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @IsInt()
  @Min(1)
  installments?: number;

  @ApiPropertyOptional({ enum: Interval })
  @IsOptional()
  @IsEnum(Interval)
  interval?: Interval;

  @ApiPropertyOptional({ example: '2026-10-05T15:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({ example: '2026-11-05T15:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  firstDueDate?: Date;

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

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  reminderDaysBefore?: number;

  @ApiPropertyOptional({ example: 'c1d9d0e3-2f0a-4b2c-8a4e-9f3e2d1a0b0c' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

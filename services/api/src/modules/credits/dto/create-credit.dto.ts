import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  CreditType,
  InterestType,
  Interval,
} from '../../../generated/prisma/client';
import type { AsDto, CreateCreditPayload } from '@indenance/contracts';

export class RecurringCreditPaymentDto {
  @ApiPropertyOptional({ enum: Interval, example: Interval.MONTHLY })
  @IsOptional()
  @IsEnum(Interval)
  interval?: Interval;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean;

  @ApiPropertyOptional({ example: '2026-11-05T15:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduledAt?: Date;

  @ApiPropertyOptional({ example: 'c1d9d0e3-2f0a-4b2c-8a4e-9f3e2d1a0b0c' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

export class CreateCreditDto implements AsDto<CreateCreditPayload> {
  @ApiPropertyOptional({ example: 'Crédito personal' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    enum: CreditType,
    description: 'Se deduce de la cuenta si es tarjeta de crédito',
  })
  @IsOptional()
  @IsEnum(CreditType)
  type?: CreditType;

  @ApiProperty({ example: '0d2b3b28-0a3a-4f6b-9b9e-4b6d0f1a2b3c' })
  @IsString()
  accountId!: string;

  @ApiPropertyOptional({
    example: 'c1d9d0e3-2f0a-4b2c-8a4e-9f3e2d1a0b0c',
    description: 'Cuenta de débito usada para pagar las cuotas',
  })
  @IsOptional()
  @IsString()
  paymentAccountId?: string;

  @ApiProperty({ example: 10000 })
  @IsInt()
  @Min(1)
  principal!: number;

  @ApiProperty({ enum: InterestType, example: InterestType.SIMPLE })
  @IsEnum(InterestType)
  interestType!: InterestType;

  @ApiPropertyOptional({ example: 12.5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1000)
  interestRate?: number;

  @ApiPropertyOptional({ enum: Interval, example: Interval.MONTHLY })
  @IsOptional()
  @IsEnum(Interval)
  compoundingInterval?: Interval;

  @ApiPropertyOptional({ example: 11200 })
  @IsOptional()
  @IsInt()
  @Min(1)
  fixedTotal?: number;

  @ApiProperty({ example: 12 })
  @IsInt()
  @Min(1)
  installments!: number;

  @ApiProperty({ enum: Interval, example: Interval.MONTHLY })
  @IsEnum(Interval)
  interval!: Interval;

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

  @ApiPropertyOptional({ example: 3, default: 3 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  reminderDaysBefore?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  disburseNow?: boolean;

  @ApiPropertyOptional({ example: 'c1d9d0e3-2f0a-4b2c-8a4e-9f3e2d1a0b0c' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ type: RecurringCreditPaymentDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => RecurringCreditPaymentDto)
  recurring?: RecurringCreditPaymentDto;
}

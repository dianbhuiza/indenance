import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import type { AsDto, UpdateLoanPayload } from '@indenance/contracts';

export class UpdateLoanDto implements AsDto<UpdateLoanPayload> {
  @ApiPropertyOptional({ example: 'Préstamo personal' })
  @IsOptional()
  @IsString()
  name?: string;
}

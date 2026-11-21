import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import type { AsDto, CreateShoppingListPayload } from '@indenance/contracts';

export class CreateShoppingListDto implements AsDto<CreateShoppingListPayload> {
  @ApiProperty({ example: 'Supermercado de la semana' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;
}

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/swagger';
import type {
  AsDto,
  UpdateShoppingListItemPayload,
} from '@indenance/contracts';
import { CreateShoppingListItemDto } from './create-shopping-list-item.dto';

export class UpdateShoppingListItemDto
  extends PartialType(CreateShoppingListItemDto)
  implements AsDto<UpdateShoppingListItemPayload>
{
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isPurchased?: boolean;
}

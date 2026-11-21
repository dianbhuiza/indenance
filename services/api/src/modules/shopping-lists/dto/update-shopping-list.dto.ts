import { PartialType } from '@nestjs/swagger';
import type { AsDto, UpdateShoppingListPayload } from '@indenance/contracts';
import { CreateShoppingListDto } from './create-shopping-list.dto';

export class UpdateShoppingListDto
  extends PartialType(CreateShoppingListDto)
  implements AsDto<UpdateShoppingListPayload> {}

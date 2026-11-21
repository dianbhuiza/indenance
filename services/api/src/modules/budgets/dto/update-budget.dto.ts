import { PartialType } from '@nestjs/swagger';
import type { AsDto, UpdateBudgetPayload } from '@indenance/contracts';
import { CreateBudgetDto } from './create-budget.dto';

export class UpdateBudgetDto
  extends PartialType(CreateBudgetDto)
  implements AsDto<UpdateBudgetPayload> {}

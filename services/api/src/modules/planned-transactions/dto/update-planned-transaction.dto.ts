import { PartialType } from '@nestjs/swagger';
import type {
  AsDto,
  UpdatePlannedTransactionPayload,
} from '@indenance/contracts';
import { CreatePlannedTransactionDto } from './create-planned-transaction.dto';

export class UpdatePlannedTransactionDto
  extends PartialType(CreatePlannedTransactionDto)
  implements AsDto<UpdatePlannedTransactionPayload> {}

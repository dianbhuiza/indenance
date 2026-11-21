import { PartialType } from '@nestjs/swagger';
import type { AsDto, UpdateTenantPayload } from '@indenance/contracts';
import { CreateTenantDto } from './create-tenant.dto';

export class UpdateTenantDto
  extends PartialType(CreateTenantDto)
  implements AsDto<UpdateTenantPayload> {}

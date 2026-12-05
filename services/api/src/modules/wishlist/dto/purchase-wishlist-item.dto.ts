import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import type { AsDto, PurchaseWishlistItemPayload } from '@indenance/contracts';

export class PurchaseWishlistItemDto implements AsDto<PurchaseWishlistItemPayload> {
  @ApiProperty({ example: '0d2b3b28-0a3a-4f6b-9b9e-4b6d0f1a2b3c' })
  @IsString()
  accountId!: string;
}

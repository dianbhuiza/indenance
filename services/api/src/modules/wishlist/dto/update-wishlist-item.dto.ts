import { PartialType } from '@nestjs/swagger';
import type { AsDto, UpdateWishlistItemPayload } from '@indenance/contracts';
import { CreateWishlistItemDto } from './create-wishlist-item.dto';

export class UpdateWishlistItemDto
  extends PartialType(CreateWishlistItemDto)
  implements AsDto<UpdateWishlistItemPayload> {}

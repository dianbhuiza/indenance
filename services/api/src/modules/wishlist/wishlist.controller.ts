import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Request,
} from '@nestjs/common';
import type {
  ServiceResponse,
  WishlistItemResponse,
} from '@indenance/contracts';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { CreateWishlistItemDto } from './dto/create-wishlist-item.dto';
import { PurchaseWishlistItemDto } from './dto/purchase-wishlist-item.dto';
import { UpdateWishlistItemDto } from './dto/update-wishlist-item.dto';
import { WishlistService } from './wishlist.service';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  create(
    @Request() request: AuthenticatedRequest,
    @Body() dto: CreateWishlistItemDto,
  ): Promise<ServiceResponse<WishlistItemResponse>> {
    return this.wishlistService.create(request.user.tenantId, dto);
  }

  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
  ): Promise<ServiceResponse<WishlistItemResponse[]>> {
    return this.wishlistService.findAll(request.user.tenantId);
  }

  @Get(':id')
  findOne(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<WishlistItemResponse>> {
    return this.wishlistService.findOne(request.user.tenantId, id);
  }

  @Patch(':id')
  update(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWishlistItemDto,
  ): Promise<ServiceResponse<WishlistItemResponse>> {
    return this.wishlistService.update(request.user.tenantId, id, dto);
  }

  @Delete(':id')
  softDelete(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<WishlistItemResponse>> {
    return this.wishlistService.softDelete(request.user.tenantId, id);
  }

  @Delete(':id/remove')
  remove(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<WishlistItemResponse>> {
    return this.wishlistService.remove(request.user.tenantId, id);
  }

  @Post(':id/purchase')
  purchase(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PurchaseWishlistItemDto,
  ): Promise<ServiceResponse<WishlistItemResponse>> {
    return this.wishlistService.purchase(
      request.user.userId,
      request.user.tenantId,
      id,
      dto,
    );
  }
}

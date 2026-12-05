import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type { WishlistItem } from '../../generated/prisma/client';
import { assertTenant } from '../shared/assert-tenant';
import { assertCategoryBelongsToTenant } from '../shared/assert-category';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionContextService } from '../shared/transaction-context/transaction-context.service';
import {
  TRANSACTION_REQUESTED_EVENT,
  type TransactionRequestedPayload,
} from '../transactions/events/transaction-requested.event';
import { CreateWishlistItemDto } from './dto/create-wishlist-item.dto';
import { PurchaseWishlistItemDto } from './dto/purchase-wishlist-item.dto';
import { UpdateWishlistItemDto } from './dto/update-wishlist-item.dto';

@Injectable()
export class WishlistService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly txContext: TransactionContextService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(
    tenantId: string | null,
    dto: CreateWishlistItemDto,
  ): Promise<WishlistItem> {
    assertTenant(tenantId);
    await assertCategoryBelongsToTenant(this.prisma, tenantId, dto.categoryId);
    return this.prisma.wishlistItem.create({
      data: {
        name: dto.name,
        url: dto.url ?? null,
        price: dto.price ?? null,
        categoryId: dto.categoryId ?? null,
        tenantId,
      },
    });
  }

  async findAll(tenantId: string | null): Promise<WishlistItem[]> {
    assertTenant(tenantId);
    return this.prisma.wishlistItem.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string | null, id: string): Promise<WishlistItem> {
    assertTenant(tenantId);
    const item = await this.prisma.wishlistItem.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!item)
      throw new NotFoundException(`WishlistItem with id ${id} not found`);
    return item;
  }

  async update(
    tenantId: string | null,
    id: string,
    dto: UpdateWishlistItemDto,
  ): Promise<WishlistItem> {
    assertTenant(tenantId);
    await this.findOne(tenantId, id);
    await assertCategoryBelongsToTenant(this.prisma, tenantId, dto.categoryId);
    const updated = await this.prisma.wishlistItem.updateMany({
      where: { id, tenantId, deletedAt: null, isPurchased: false },
      data: dto,
    });
    if (updated.count === 0)
      throw new BadRequestException(
        'Purchased wishlist items cannot be edited',
      );
    return this.findOne(tenantId, id);
  }

  async softDelete(tenantId: string | null, id: string): Promise<WishlistItem> {
    assertTenant(tenantId);
    const updated = await this.prisma.wishlistItem.updateMany({
      where: { id, tenantId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    if (updated.count === 0)
      throw new NotFoundException(`WishlistItem with id ${id} not found`);
    return this.prisma.wishlistItem.findUniqueOrThrow({ where: { id } });
  }

  async remove(tenantId: string | null, id: string): Promise<WishlistItem> {
    assertTenant(tenantId);
    const item = await this.findOne(tenantId, id);
    const deleted = await this.prisma.wishlistItem.deleteMany({
      where: { id, tenantId },
    });
    if (deleted.count === 0)
      throw new NotFoundException(`WishlistItem with id ${id} not found`);
    return item;
  }

  async purchase(
    userId: string,
    tenantId: string | null,
    id: string,
    dto: PurchaseWishlistItemDto,
  ): Promise<WishlistItem> {
    assertTenant(tenantId);

    return this.txContext.run(async () => {
      const tx = this.txContext.client();
      const item = await tx.wishlistItem.findFirst({
        where: { id, tenantId, deletedAt: null },
      });
      if (!item)
        throw new NotFoundException(`WishlistItem with id ${id} not found`);
      if (item.isPurchased)
        throw new BadRequestException('WishlistItem already purchased');
      if (!item.price || item.price <= 0)
        throw new BadRequestException(
          'WishlistItem must have a price greater than 0',
        );

      const claimed = await tx.wishlistItem.updateMany({
        where: { id, tenantId, deletedAt: null, isPurchased: false },
        data: { isPurchased: true, purchasedAt: new Date() },
      });
      if (claimed.count === 0)
        throw new BadRequestException('WishlistItem already purchased');

      const payload: TransactionRequestedPayload = {
        userId,
        tenantId,
        accountId: dto.accountId,
        amount: item.price,
        type: 'EXPENSE',
        categoryId: item.categoryId ?? undefined,
      };

      const results = await this.eventEmitter.emitAsync(
        TRANSACTION_REQUESTED_EVENT,
        payload,
      );
      if (!results[0])
        throw new Error('No handler processed the transaction request');

      return tx.wishlistItem.findUniqueOrThrow({ where: { id } });
    });
  }
}

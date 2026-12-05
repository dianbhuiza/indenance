import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionContextService } from '../shared/transaction-context/transaction-context.service';
import { TRANSACTION_REQUESTED_EVENT } from '../transactions/events/transaction-requested.event';
import { WishlistService } from './wishlist.service';

describe('WishlistService', () => {
  let service: WishlistService;

  const prismaMock = {
    $transaction: jest.fn((arg: unknown) =>
      Array.isArray(arg)
        ? Promise.all(arg)
        : (arg as (tx: unknown) => Promise<unknown>)(prismaTxMock),
    ),
    wishlistItem: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
    },
    category: {
      findFirst: jest.fn(),
    },
  };

  const prismaTxMock = {
    wishlistItem: {
      findFirst: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const eventEmitterMock = {
    emitAsync: jest.fn(),
  };

  const itemMock = {
    id: 'wish-1',
    name: 'Auriculares',
    url: 'https://tienda.example.com/auriculares',
    price: 150000,
    isPurchased: false,
    purchasedAt: null,
    categoryId: 'cat-1',
    tenantId: 'tenant-1',
    deletedAt: null,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WishlistService,
        TransactionContextService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: EventEmitter2, useValue: eventEmitterMock },
      ],
    }).compile();

    service = module.get<WishlistService>(WishlistService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('creates an item for the tenant with null optional fields', async () => {
      prismaMock.category.findFirst.mockResolvedValue({ id: 'cat-1' });
      prismaMock.wishlistItem.create.mockResolvedValue(itemMock);

      await service.create('tenant-1', {
        name: 'Auriculares',
        categoryId: 'cat-1',
      });

      expect(prismaMock.category.findFirst).toHaveBeenCalledWith({
        where: { id: 'cat-1', tenantId: 'tenant-1' },
      });
      expect(prismaMock.wishlistItem.create).toHaveBeenCalledWith({
        data: {
          name: 'Auriculares',
          url: null,
          price: null,
          categoryId: 'cat-1',
          tenantId: 'tenant-1',
        },
      });
    });

    it('rejects users without a tenant', async () => {
      await expect(
        service.create(null, { name: 'Auriculares' }),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('rejects categories from another tenant', async () => {
      prismaMock.category.findFirst.mockResolvedValue(null);

      await expect(
        service.create('tenant-1', {
          name: 'Auriculares',
          categoryId: 'cat-x',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('returns only non-deleted items ordered by creation date', async () => {
      prismaMock.wishlistItem.findMany.mockResolvedValue([itemMock]);

      const result = await service.findAll('tenant-1');

      expect(prismaMock.wishlistItem.findMany).toHaveBeenCalledWith({
        where: { tenantId: 'tenant-1', deletedAt: null },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual([itemMock]);
    });
  });

  describe('findOne', () => {
    it('throws NotFoundException when the item does not exist', async () => {
      prismaMock.wishlistItem.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne('tenant-1', 'wish-x'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates an unpurchased item', async () => {
      prismaMock.wishlistItem.findFirst.mockResolvedValue(itemMock);
      prismaMock.wishlistItem.updateMany.mockResolvedValue({ count: 1 });

      await service.update('tenant-1', 'wish-1', { name: 'Auriculares Pro' });

      expect(prismaMock.wishlistItem.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'wish-1',
          tenantId: 'tenant-1',
          deletedAt: null,
          isPurchased: false,
        },
        data: { name: 'Auriculares Pro' },
      });
    });

    it('rejects editing purchased items', async () => {
      prismaMock.wishlistItem.findFirst.mockResolvedValue(itemMock);
      prismaMock.wishlistItem.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        service.update('tenant-1', 'wish-1', { name: 'Cambio' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('softDelete', () => {
    it('soft deletes the item', async () => {
      prismaMock.wishlistItem.updateMany.mockResolvedValue({ count: 1 });
      prismaMock.wishlistItem.findUniqueOrThrow.mockResolvedValue(itemMock);

      await service.softDelete('tenant-1', 'wish-1');

      expect(prismaMock.wishlistItem.updateMany).toHaveBeenCalledWith({
        where: { id: 'wish-1', tenantId: 'tenant-1', deletedAt: null },
        data: { deletedAt: expect.any(Date) as Date },
      });
    });
  });

  describe('purchase', () => {
    it('marks the item purchased and emits a transaction request', async () => {
      prismaTxMock.wishlistItem.findFirst.mockResolvedValue(itemMock);
      prismaTxMock.wishlistItem.updateMany.mockResolvedValue({ count: 1 });
      eventEmitterMock.emitAsync.mockResolvedValue([{ id: 'tx-1' }]);
      prismaTxMock.wishlistItem.findUniqueOrThrow.mockResolvedValue({
        ...itemMock,
        isPurchased: true,
        purchasedAt: new Date(),
      });

      const result = await service.purchase('user-1', 'tenant-1', 'wish-1', {
        accountId: 'account-1',
      });

      expect(prismaTxMock.wishlistItem.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'wish-1',
          tenantId: 'tenant-1',
          deletedAt: null,
          isPurchased: false,
        },
        data: { isPurchased: true, purchasedAt: expect.any(Date) as Date },
      });
      expect(eventEmitterMock.emitAsync).toHaveBeenCalledWith(
        TRANSACTION_REQUESTED_EVENT,
        {
          userId: 'user-1',
          tenantId: 'tenant-1',
          accountId: 'account-1',
          amount: 150000,
          type: 'EXPENSE',
          categoryId: 'cat-1',
        },
      );
      expect(result.isPurchased).toBe(true);
    });

    it('rejects items without a price', async () => {
      prismaTxMock.wishlistItem.findFirst.mockResolvedValue({
        ...itemMock,
        price: null,
      });

      await expect(
        service.purchase('user-1', 'tenant-1', 'wish-1', {
          accountId: 'account-1',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects already purchased items', async () => {
      prismaTxMock.wishlistItem.findFirst.mockResolvedValue({
        ...itemMock,
        isPurchased: true,
      });

      await expect(
        service.purchase('user-1', 'tenant-1', 'wish-1', {
          accountId: 'account-1',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects users without a tenant', async () => {
      await expect(
        service.purchase('user-1', null, 'wish-1', { accountId: 'account-1' }),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});

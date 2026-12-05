import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  Account,
  Category,
  Prisma,
  Transaction,
} from '../../generated/prisma/client';
import { assertTenant } from '../shared/assert-tenant';
import { assertCategoryBelongsToTenant } from '../shared/assert-category';
import { BudgetsService } from '../budgets/budgets.service';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionContextService } from '../shared/transaction-context/transaction-context.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

type TransactionWithRelations = Transaction & {
  account: Account;
  category: Category | null;
};

@Injectable()
export class TransactionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly txContext: TransactionContextService,
    private readonly budgetsService: BudgetsService,
  ) {}

  async record(
    userId: string,
    tenantId: string | null,
    dto: CreateTransactionDto,
  ): Promise<Transaction> {
    assertTenant(tenantId);
    if (this.txContext.isActive()) {
      return this.recordWith(this.txContext.client(), userId, tenantId, dto);
    }
    return this.prisma.$transaction((tx) =>
      this.recordWith(tx, userId, tenantId, dto),
    );
  }

  private async recordWith(
    tx: Prisma.TransactionClient,
    userId: string,
    tenantId: string,
    dto: CreateTransactionDto,
  ): Promise<Transaction> {
    const account = await tx.account.findFirst({
      where: { id: dto.accountId, userId, tenantId },
    });
    if (!account)
      throw new NotFoundException(`Account with id ${dto.accountId} not found`);

    await assertCategoryBelongsToTenant(tx, tenantId, dto.categoryId);

    const transaction = await tx.transaction.create({
      data: {
        accountId: dto.accountId,
        tenantId,
        amount: dto.amount,
        type: dto.type,
        categoryId: dto.categoryId ?? null,
      },
    });

    // DEBIT accounts store available funds; CREDIT accounts store debt, so an
    // expense increases their balance and a payment (income) reduces it.
    const isCredit = account.kind === 'CREDIT';
    const delta =
      dto.type === 'INCOME'
        ? isCredit
          ? -dto.amount
          : dto.amount
        : isCredit
          ? dto.amount
          : -dto.amount;

    await tx.account.update({
      where: { id: account.id },
      data: { balance: { increment: delta } },
    });

    if (dto.type === 'EXPENSE') {
      await this.budgetsService.applyExpense(
        tx,
        tenantId,
        dto.categoryId ?? null,
        dto.amount,
      );
    }

    return transaction;
  }

  async findAll(
    userId: string,
    tenantId: string | null,
  ): Promise<TransactionWithRelations[]> {
    assertTenant(tenantId);
    return this.prisma.transaction.findMany({
      where: { tenantId, account: { userId } },
      include: { account: true, category: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}

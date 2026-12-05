import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type {
  Account,
  Category,
  Credit,
  CreditInstallment,
  CreditStatus,
  CreditType,
  PlannedTransaction,
  Prisma,
  Transaction,
} from '../../generated/prisma/client';
import { assertTenant } from '../shared/assert-tenant';
import { assertCategoryBelongsToTenant } from '../shared/assert-category';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionContextService } from '../shared/transaction-context/transaction-context.service';
import {
  TRANSACTION_REQUESTED_EVENT,
  type TransactionRequestedPayload,
} from '../transactions/events/transaction-requested.event';
import { CreateCreditDto } from './dto/create-credit.dto';
import { UpdateCreditDto } from './dto/update-credit.dto';
import {
  alignDueDay,
  buildInstallmentSchedule,
  resolveCreditInterest,
} from './credit-calc';

const CREDIT_INCLUDE = {
  account: true,
  paymentAccount: true,
  category: true,
  plannedTransaction: true,
  installmentRecords: { orderBy: { number: 'asc' as const } },
} as const;

type CreditWithRelations = Credit & {
  account: Account;
  paymentAccount: Account | null;
  category: Category | null;
  installmentRecords: CreditInstallment[];
  plannedTransaction: PlannedTransaction | null;
};

const VALID_STATUSES: CreditStatus[] = ['ACTIVE', 'COMPLETED', 'CANCELLED'];
const VALID_DAYS_MESSAGE =
  'paymentDueDay and statementCutoffDay must be between 1 and 31';

function normalizeDay(value: number | null | undefined): number | null {
  if (value === undefined || value === null) return null;
  if (!Number.isInteger(value) || value < 1 || value > 31)
    throw new BadRequestException(VALID_DAYS_MESSAGE);
  return value;
}

@Injectable()
export class CreditsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly txContext: TransactionContextService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(
    userId: string,
    tenantId: string | null,
    dto: CreateCreditDto,
  ): Promise<CreditWithRelations> {
    assertTenant(tenantId);
    if (this.txContext.isActive())
      return this.createWith(userId, tenantId, dto);
    return this.txContext.run(() => this.createWith(userId, tenantId, dto));
  }

  private async createWith(
    userId: string,
    tenantId: string,
    dto: CreateCreditDto,
  ): Promise<CreditWithRelations> {
    const tx = this.txContext.client();
    const account = await this.requireAccount(
      tx,
      userId,
      tenantId,
      dto.accountId,
    );
    const type: CreditType =
      account.kind === 'CREDIT' ? 'CARD' : (dto.type ?? 'PERSONAL');

    if (type === 'CARD' && account.kind !== 'CREDIT')
      throw new BadRequestException(
        'CARD credits must use an account of kind CREDIT',
      );
    if (type === 'PERSONAL' && account.kind === 'CREDIT')
      throw new BadRequestException(
        'A CREDIT account can only be used by a CARD credit',
      );

    const paymentAccount = await this.resolvePaymentAccount(
      tx,
      userId,
      tenantId,
      type,
      account.id,
      dto.paymentAccountId,
    );

    await assertCategoryBelongsToTenant(tx, tenantId, dto.categoryId);
    await assertCategoryBelongsToTenant(
      tx,
      tenantId,
      dto.recurring?.categoryId,
    );

    const statementCutoffDay = normalizeDay(
      dto.statementCutoffDay ?? account.statementCutoffDay,
    );
    const paymentDueDay = normalizeDay(
      dto.paymentDueDay ?? account.paymentDueDay,
    );
    const reminderDaysBefore = dto.reminderDaysBefore ?? 3;
    if (
      !Number.isInteger(reminderDaysBefore) ||
      reminderDaysBefore < 0 ||
      reminderDaysBefore > 60
    )
      throw new BadRequestException(
        'reminderDaysBefore must be between 0 and 60',
      );

    const startDate = dto.startDate ?? new Date();
    const firstDueDate =
      dto.firstDueDate ?? alignDueDay(startDate, paymentDueDay);

    const interest = resolveCreditInterest({
      principal: dto.principal,
      interestType: dto.interestType,
      interestRate: dto.interestRate,
      compoundingInterval: dto.compoundingInterval,
      fixedTotal: dto.fixedTotal,
      installments: dto.installments,
      interval: dto.interval,
    });

    const schedule = buildInstallmentSchedule({
      totalRepayment: interest.totalRepayment,
      installments: dto.installments,
      interval: dto.interval,
      firstDueDate,
      paymentDueDay,
    });
    const baseAmount = Math.floor(interest.totalRepayment / dto.installments);

    const credit = await tx.credit.create({
      data: {
        name: dto.name ?? null,
        type,
        accountId: account.id,
        paymentAccountId: paymentAccount?.id ?? null,
        tenantId,
        principal: dto.principal,
        interestType: interest.interestType,
        interestRate: interest.interestRate,
        compoundingInterval: interest.compoundingInterval,
        interestPeriods: interest.interestPeriods,
        totalRepayment: interest.totalRepayment,
        interestAmount: interest.interestAmount,
        installments: dto.installments,
        installmentAmount: baseAmount,
        interval: dto.interval,
        startDate,
        firstDueDate,
        statementCutoffDay,
        paymentDueDay,
        reminderDaysBefore,
        categoryId: dto.categoryId ?? null,
      },
    });

    await tx.creditInstallment.createMany({
      data: schedule.map((entry) => ({
        creditId: credit.id,
        number: entry.number,
        dueAt: entry.dueAt,
        amount: entry.amount,
      })),
    });

    if (type === 'PERSONAL' && (dto.disburseNow ?? true)) {
      await this.requestTransaction({
        userId,
        tenantId,
        accountId: account.id,
        amount: dto.principal,
        type: 'INCOME',
      });
    }

    // Card credits are paid through reminders/manual payments: an automatic
    // recurring expense would only touch the source account and would not
    // reduce the card debt, so it is intentionally skipped for CARD.
    if (dto.recurring && type === 'PERSONAL') {
      await this.createRecurringPayment(tx, credit.id, {
        tenantId,
        accountId: paymentAccount?.id ?? account.id,
        amount: baseAmount,
        interval: dto.recurring.interval ?? dto.interval,
        scheduledAt: dto.recurring.scheduledAt ?? schedule[0].dueAt,
        requiresApproval: dto.recurring.requiresApproval ?? true,
        occurrences: dto.installments,
        categoryId: dto.recurring.categoryId ?? dto.categoryId ?? null,
      });
    }

    return tx.credit.findUniqueOrThrow({
      where: { id: credit.id },
      include: CREDIT_INCLUDE,
    });
  }

  private async createRecurringPayment(
    tx: ReturnType<TransactionContextService['client']>,
    creditId: string,
    args: {
      tenantId: string;
      accountId: string;
      amount: number;
      interval: CreateCreditDto['interval'];
      scheduledAt: Date;
      requiresApproval: boolean;
      occurrences: number;
      categoryId: string | null;
    },
  ): Promise<void> {
    await tx.plannedTransaction.create({
      data: {
        accountId: args.accountId,
        tenantId: args.tenantId,
        amount: args.amount,
        type: 'EXPENSE',
        scheduledAt: args.scheduledAt,
        isRecurring: true,
        interval: args.interval,
        requiresApproval: args.requiresApproval,
        occurrences: args.occurrences,
        categoryId: args.categoryId,
        creditId,
      },
    });
  }

  async findAll(
    userId: string,
    tenantId: string | null,
    status?: string,
  ): Promise<CreditWithRelations[]> {
    assertTenant(tenantId);
    if (status && !VALID_STATUSES.includes(status as CreditStatus))
      throw new BadRequestException(
        `status must be one of ${VALID_STATUSES.join(', ')}`,
      );
    return this.prisma.credit.findMany({
      where: {
        tenantId,
        deletedAt: null,
        status: status as CreditStatus | undefined,
        account: { userId },
      },
      include: CREDIT_INCLUDE,
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(
    userId: string,
    tenantId: string | null,
    id: string,
  ): Promise<CreditWithRelations> {
    assertTenant(tenantId);
    return this.findOneWith(this.prisma, userId, tenantId, id);
  }

  private async findOneWith(
    client: PrismaService | Prisma.TransactionClient,
    userId: string,
    tenantId: string,
    id: string,
  ): Promise<CreditWithRelations> {
    const credit = await client.credit.findFirst({
      where: { id, tenantId, deletedAt: null, account: { userId } },
      include: CREDIT_INCLUDE,
    });
    if (!credit) throw new NotFoundException(`Credit with id ${id} not found`);
    return credit;
  }

  async update(
    userId: string,
    tenantId: string | null,
    id: string,
    dto: UpdateCreditDto,
  ): Promise<CreditWithRelations> {
    assertTenant(tenantId);
    if (this.txContext.isActive())
      return this.updateWith(userId, tenantId, id, dto);
    return this.txContext.run(() => this.updateWith(userId, tenantId, id, dto));
  }

  private async updateWith(
    userId: string,
    tenantId: string,
    id: string,
    dto: UpdateCreditDto,
  ): Promise<CreditWithRelations> {
    const tx = this.txContext.client();
    const existing = await this.findOneWith(tx, userId, tenantId, id);
    if (existing.status === 'CANCELLED')
      throw new BadRequestException('Cannot update a cancelled credit');

    let paymentAccountId = existing.paymentAccountId;
    if (dto.paymentAccountId !== undefined) {
      const account = await this.requireAccount(
        tx,
        userId,
        tenantId,
        dto.paymentAccountId,
      );
      if (account.kind !== 'DEBIT')
        throw new BadRequestException(
          'paymentAccountId must reference a DEBIT account',
        );
      if (account.id === existing.accountId)
        throw new BadRequestException(
          'paymentAccountId must be different from the credit account',
        );
      paymentAccountId = account.id;
    }

    const categoryId =
      dto.categoryId !== undefined
        ? dto.categoryId || null
        : existing.categoryId;
    if (dto.categoryId !== undefined)
      await assertCategoryBelongsToTenant(tx, tenantId, dto.categoryId);

    const statementCutoffDay =
      dto.statementCutoffDay !== undefined
        ? normalizeDay(dto.statementCutoffDay)
        : existing.statementCutoffDay;
    const paymentDueDay =
      dto.paymentDueDay !== undefined
        ? normalizeDay(dto.paymentDueDay)
        : existing.paymentDueDay;
    const reminderDaysBefore =
      dto.reminderDaysBefore !== undefined
        ? dto.reminderDaysBefore
        : existing.reminderDaysBefore;
    if (
      !Number.isInteger(reminderDaysBefore) ||
      reminderDaysBefore < 0 ||
      reminderDaysBefore > 60
    )
      throw new BadRequestException(
        'reminderDaysBefore must be between 0 and 60',
      );

    const baseData: Prisma.CreditUpdateInput = {
      ...(dto.name !== undefined && { name: dto.name }),
      paymentAccount: paymentAccountId
        ? { connect: { id: paymentAccountId } }
        : { disconnect: true },
      statementCutoffDay,
      paymentDueDay,
      reminderDaysBefore,
      category: categoryId
        ? { connect: { id: categoryId } }
        : { disconnect: true },
    };

    const scheduleFields = [
      'principal',
      'interestType',
      'interestRate',
      'compoundingInterval',
      'fixedTotal',
      'installments',
      'interval',
      'startDate',
      'firstDueDate',
    ] as const;
    const scheduleChanged = scheduleFields.some(
      (field) => dto[field] !== undefined,
    );

    if (!scheduleChanged) {
      await tx.credit.update({ where: { id }, data: baseData });
      return this.findOneWith(tx, userId, tenantId, id);
    }

    const principal = dto.principal ?? existing.principal;
    const interestType = dto.interestType ?? existing.interestType;
    const installments = dto.installments ?? existing.installments;
    const interval = dto.interval ?? existing.interval;
    const startDate = dto.startDate ?? existing.startDate;
    const firstDueDate = dto.firstDueDate ?? existing.firstDueDate;
    const interest = resolveCreditInterest({
      principal,
      interestType,
      interestRate:
        dto.interestRate !== undefined
          ? dto.interestRate
          : existing.interestRate,
      compoundingInterval:
        dto.compoundingInterval !== undefined
          ? dto.compoundingInterval
          : existing.compoundingInterval,
      fixedTotal:
        dto.fixedTotal !== undefined ? dto.fixedTotal : existing.totalRepayment,
      installments,
      interval,
    });

    const paidCount = existing.installmentRecords.filter(
      (entry) => entry.status === 'PAID',
    ).length;
    if (installments < paidCount)
      throw new BadRequestException(
        'The new installment count cannot be lower than the paid installments',
      );

    const schedule = buildInstallmentSchedule({
      totalRepayment: interest.totalRepayment,
      installments,
      interval,
      firstDueDate,
      paymentDueDay,
    });
    const baseAmount = Math.floor(interest.totalRepayment / installments);

    await tx.creditInstallment.deleteMany({
      where: { creditId: id, status: 'PENDING' },
    });
    await tx.creditInstallment.createMany({
      data: schedule
        .filter((entry) => entry.number > paidCount)
        .map((entry) => ({
          creditId: id,
          number: entry.number,
          dueAt: entry.dueAt,
          amount: entry.amount,
        })),
    });

    await tx.credit.update({
      where: { id },
      data: {
        ...baseData,
        principal,
        interestType: interest.interestType,
        interestRate: interest.interestRate,
        compoundingInterval: interest.compoundingInterval,
        interestPeriods: interest.interestPeriods,
        totalRepayment: interest.totalRepayment,
        interestAmount: interest.interestAmount,
        installments,
        installmentAmount: baseAmount,
        interval,
        startDate,
        firstDueDate,
        status: 'ACTIVE',
      },
    });

    if (existing.plannedTransaction) {
      await tx.plannedTransaction.updateMany({
        where: { id: existing.plannedTransaction.id, deletedAt: null },
        data: {
          amount: baseAmount,
          interval,
          occurrences: installments,
          scheduledAt: schedule[Math.min(paidCount, schedule.length - 1)].dueAt,
          categoryId,
        },
      });
    }

    return this.findOneWith(tx, userId, tenantId, id);
  }

  async payInstallment(
    userId: string,
    tenantId: string | null,
    creditId: string,
    installmentId: string,
  ): Promise<CreditInstallment> {
    assertTenant(tenantId);
    const credit = await this.findOne(userId, tenantId, creditId);
    if (credit.status !== 'ACTIVE')
      throw new BadRequestException('Credit is not active');

    const installment = await this.prisma.creditInstallment.findFirst({
      where: { id: installmentId, creditId },
    });
    if (!installment)
      throw new NotFoundException(
        `Installment with id ${installmentId} not found`,
      );
    if (installment.status !== 'PENDING')
      throw new BadRequestException(
        `Installment #${installment.number} is already paid`,
      );

    if (this.txContext.isActive())
      return this.payWith(userId, tenantId, credit, installment);
    return this.txContext.run(() =>
      this.payWith(userId, tenantId, credit, installment),
    );
  }

  private async payWith(
    userId: string,
    tenantId: string,
    credit: CreditWithRelations,
    installment: CreditInstallment,
  ): Promise<CreditInstallment> {
    const tx = this.txContext.client();
    const sourceAccountId =
      credit.type === 'CARD'
        ? credit.paymentAccountId
        : (credit.paymentAccountId ?? credit.accountId);
    if (!sourceAccountId)
      throw new BadRequestException(
        'The credit needs a payment account to register the payment',
      );

    const claimed = await tx.creditInstallment.updateMany({
      where: { id: installment.id, status: 'PENDING' },
      data: { status: 'PAID', paidAt: new Date() },
    });
    if (claimed.count === 0)
      throw new BadRequestException(
        `Installment #${installment.number} is already paid`,
      );

    const transaction = await this.requestTransaction({
      userId,
      tenantId,
      accountId: sourceAccountId,
      amount: installment.amount,
      type: 'EXPENSE',
      categoryId: credit.categoryId ?? undefined,
    });

    if (credit.type === 'CARD') {
      await this.requestTransaction({
        userId,
        tenantId,
        accountId: credit.accountId,
        amount: installment.amount,
        type: 'INCOME',
      });
    }

    await tx.creditInstallment.update({
      where: { id: installment.id },
      data: { transactionId: transaction.id },
    });

    await this.completeIfFullyPaid(tx, credit.id);

    return tx.creditInstallment.findUniqueOrThrow({
      where: { id: installment.id },
    });
  }

  async remove(
    userId: string,
    tenantId: string | null,
    id: string,
  ): Promise<CreditWithRelations> {
    assertTenant(tenantId);
    if (this.txContext.isActive()) return this.removeWith(userId, tenantId, id);
    return this.txContext.run(() => this.removeWith(userId, tenantId, id));
  }

  private async removeWith(
    userId: string,
    tenantId: string,
    id: string,
  ): Promise<CreditWithRelations> {
    const tx = this.txContext.client();
    const credit = await this.findOneWith(tx, userId, tenantId, id);

    await tx.credit.update({
      where: { id: credit.id },
      data: { deletedAt: new Date(), status: 'CANCELLED' },
    });

    if (credit.plannedTransaction) {
      await tx.plannedTransaction.updateMany({
        where: {
          id: credit.plannedTransaction.id,
          deletedAt: null,
          status: 'ACTIVE',
        },
        data: { deletedAt: new Date() },
      });
      await tx.plannedTransactionAlert.updateMany({
        where: {
          plannedTransactionId: credit.plannedTransaction.id,
          status: 'PENDING',
        },
        data: { status: 'REJECTED', resolvedAt: new Date() },
      });
    }

    return tx.credit.findUniqueOrThrow({
      where: { id: credit.id },
      include: CREDIT_INCLUDE,
    });
  }

  private async completeIfFullyPaid(
    tx: ReturnType<TransactionContextService['client']>,
    creditId: string,
  ): Promise<void> {
    const pending = await tx.creditInstallment.count({
      where: { creditId, status: 'PENDING' },
    });
    if (pending > 0) return;
    await tx.credit.updateMany({
      where: { id: creditId, status: 'ACTIVE' },
      data: { status: 'COMPLETED' },
    });
  }

  private async requestTransaction(
    payload: TransactionRequestedPayload,
  ): Promise<Transaction> {
    const results = await this.eventEmitter.emitAsync(
      TRANSACTION_REQUESTED_EVENT,
      payload,
    );
    const transaction = results[0] as Transaction | undefined;
    if (!transaction)
      throw new Error('No handler processed the transaction request');
    return transaction;
  }

  private async requireAccount(
    tx: ReturnType<TransactionContextService['client']>,
    userId: string,
    tenantId: string,
    accountId: string,
  ): Promise<Account> {
    const account = await tx.account.findFirst({
      where: { id: accountId, userId, tenantId },
    });
    if (!account)
      throw new NotFoundException(`Account with id ${accountId} not found`);
    return account;
  }

  private async resolvePaymentAccount(
    tx: ReturnType<TransactionContextService['client']>,
    userId: string,
    tenantId: string,
    type: CreditType,
    creditAccountId: string,
    paymentAccountId?: string,
  ): Promise<Account | null> {
    if (!paymentAccountId) {
      if (type === 'CARD')
        throw new BadRequestException(
          'paymentAccountId is required for CARD credits',
        );
      return null;
    }
    const account = await this.requireAccount(
      tx,
      userId,
      tenantId,
      paymentAccountId,
    );
    if (account.kind !== 'DEBIT')
      throw new BadRequestException(
        'paymentAccountId must reference a DEBIT account',
      );
    if (account.id === creditAccountId)
      throw new BadRequestException(
        'paymentAccountId must be different from the credit account',
      );
    return account;
  }
}

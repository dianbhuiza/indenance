import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Account, AccountKind } from '../../generated/prisma/client';
import { assertTenant } from '../shared/assert-tenant';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    tenantId: string | null,
    dto: CreateAccountDto,
  ): Promise<Account> {
    assertTenant(tenantId);
    const kind = dto.kind ?? AccountKind.DEBIT;
    this.assertCardFields(
      kind,
      dto.creditLimit,
      dto.statementCutoffDay,
      dto.paymentDueDay,
    );
    return this.prisma.account.create({
      data: {
        userId,
        tenantId,
        name: dto.name,
        currency: dto.currency,
        balance: dto.balance ?? 0,
        kind,
        creditLimit: kind === AccountKind.CREDIT ? dto.creditLimit : null,
        statementCutoffDay:
          kind === AccountKind.CREDIT ? (dto.statementCutoffDay ?? null) : null,
        paymentDueDay:
          kind === AccountKind.CREDIT ? (dto.paymentDueDay ?? null) : null,
      },
    });
  }

  private assertCardFields(
    kind: AccountKind,
    creditLimit: number | undefined | null,
    statementCutoffDay: number | undefined | null,
    paymentDueDay: number | undefined | null,
  ): void {
    const hasCardFields =
      creditLimit !== undefined ||
      statementCutoffDay !== undefined ||
      paymentDueDay !== undefined;
    if (kind === AccountKind.DEBIT) {
      if (hasCardFields)
        throw new BadRequestException(
          'creditLimit, statementCutoffDay and paymentDueDay are only valid for CREDIT accounts',
        );
      return;
    }
    if (!creditLimit)
      throw new BadRequestException(
        'creditLimit is required for CREDIT accounts',
      );
  }

  async findAll(userId: string, tenantId: string | null): Promise<Account[]> {
    assertTenant(tenantId);
    return this.prisma.account.findMany({
      where: { userId, tenantId },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(
    userId: string,
    tenantId: string | null,
    id: string,
  ): Promise<Account> {
    assertTenant(tenantId);
    const account = await this.prisma.account.findFirst({
      where: { id, userId, tenantId },
    });
    if (!account)
      throw new NotFoundException(`Account with id ${id} not found`);
    return account;
  }

  async update(
    userId: string,
    tenantId: string | null,
    id: string,
    dto: UpdateAccountDto,
  ): Promise<Account> {
    assertTenant(tenantId);
    const existing = await this.findOne(userId, tenantId, id);
    const kind = dto.kind ?? existing.kind;
    const creditLimit =
      dto.creditLimit !== undefined ? dto.creditLimit : existing.creditLimit;
    const statementCutoffDay =
      dto.statementCutoffDay !== undefined
        ? dto.statementCutoffDay
        : existing.statementCutoffDay;
    const paymentDueDay =
      dto.paymentDueDay !== undefined
        ? dto.paymentDueDay
        : existing.paymentDueDay;
    const touchesCardFields =
      dto.kind !== undefined ||
      dto.creditLimit !== undefined ||
      dto.statementCutoffDay !== undefined ||
      dto.paymentDueDay !== undefined;
    if (touchesCardFields)
      this.assertCardFields(
        kind,
        creditLimit,
        statementCutoffDay,
        paymentDueDay,
      );

    const updated = await this.prisma.account.updateMany({
      where: { id, userId, tenantId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.currency !== undefined && { currency: dto.currency }),
        ...(dto.kind !== undefined && { kind: dto.kind }),
        ...(dto.creditLimit !== undefined && { creditLimit: dto.creditLimit }),
        ...(dto.statementCutoffDay !== undefined && {
          statementCutoffDay: dto.statementCutoffDay,
        }),
        ...(dto.paymentDueDay !== undefined && {
          paymentDueDay: dto.paymentDueDay,
        }),
        ...(kind === AccountKind.DEBIT && {
          creditLimit: null,
          statementCutoffDay: null,
          paymentDueDay: null,
        }),
      },
    });
    if (updated.count === 0)
      throw new NotFoundException(`Account with id ${id} not found`);
    return this.findOne(userId, tenantId, id);
  }

  async remove(
    userId: string,
    tenantId: string | null,
    id: string,
  ): Promise<Account> {
    assertTenant(tenantId);
    const account = await this.findOne(userId, tenantId, id);

    const [transactions, plannedTransactions] = await Promise.all([
      this.prisma.transaction.count({ where: { accountId: id } }),
      this.prisma.plannedTransaction.count({ where: { accountId: id } }),
    ]);
    if (transactions > 0 || plannedTransactions > 0) {
      throw new ConflictException(
        'Cannot delete an account with transactions or planned transactions',
      );
    }

    const deleted = await this.prisma.account.deleteMany({
      where: { id, userId, tenantId },
    });
    if (deleted.count === 0)
      throw new NotFoundException(`Account with id ${id} not found`);
    return account;
  }
}

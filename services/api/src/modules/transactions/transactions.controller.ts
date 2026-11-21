import { Body, Controller, Get, Post, Request } from '@nestjs/common';
import type {
  ServiceResponse,
  TransactionResponse,
  TransactionWithRelationsResponse,
} from '@indenance/contracts';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionsService } from './transactions.service';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  create(
    @Request() request: AuthenticatedRequest,
    @Body() dto: CreateTransactionDto,
  ): Promise<ServiceResponse<TransactionResponse>> {
    return this.transactionsService.record(
      request.user.userId,
      request.user.tenantId,
      dto,
    );
  }

  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
  ): Promise<ServiceResponse<TransactionWithRelationsResponse[]>> {
    return this.transactionsService.findAll(
      request.user.userId,
      request.user.tenantId,
    );
  }
}

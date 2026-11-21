import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import type {
  PlannedTransactionResponse,
  PlannedTransactionWithRelationsResponse,
  ServiceResponse,
} from '@indenance/contracts';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { CreatePlannedTransactionDto } from './dto/create-planned-transaction.dto';
import { UpdatePlannedTransactionDto } from './dto/update-planned-transaction.dto';
import { PlannedTransactionsService } from './planned-transactions.service';

@Controller('planned-transactions')
export class PlannedTransactionsController {
  constructor(
    private readonly plannedTransactionsService: PlannedTransactionsService,
  ) {}

  @Post()
  create(
    @Request() request: AuthenticatedRequest,
    @Body() dto: CreatePlannedTransactionDto,
  ): Promise<ServiceResponse<PlannedTransactionResponse>> {
    return this.plannedTransactionsService.create(
      request.user.userId,
      request.user.tenantId,
      dto,
    );
  }

  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
    @Query('status') status?: string,
  ): Promise<ServiceResponse<PlannedTransactionWithRelationsResponse[]>> {
    return this.plannedTransactionsService.findAll(
      request.user.userId,
      request.user.tenantId,
      status,
    );
  }

  @Get(':id')
  findOne(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<PlannedTransactionResponse>> {
    return this.plannedTransactionsService.findOne(
      request.user.userId,
      request.user.tenantId,
      id,
    );
  }

  @Patch(':id')
  update(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePlannedTransactionDto,
  ): Promise<ServiceResponse<PlannedTransactionResponse>> {
    return this.plannedTransactionsService.update(
      request.user.userId,
      request.user.tenantId,
      id,
      dto,
    );
  }

  @Delete(':id')
  softDelete(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<PlannedTransactionResponse>> {
    return this.plannedTransactionsService.softDelete(
      request.user.userId,
      request.user.tenantId,
      id,
    );
  }

  @Delete(':id/remove')
  remove(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<PlannedTransactionResponse>> {
    return this.plannedTransactionsService.remove(
      request.user.userId,
      request.user.tenantId,
      id,
    );
  }
}

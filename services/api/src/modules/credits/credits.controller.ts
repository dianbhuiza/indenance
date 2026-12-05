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
  CreditInstallmentResponse,
  CreditResponse,
  CreditWithRelationsResponse,
  ServiceResponse,
} from '@indenance/contracts';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { CreateCreditDto } from './dto/create-credit.dto';
import { UpdateCreditDto } from './dto/update-credit.dto';
import { CreditsService } from './credits.service';

@Controller('credits')
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Post()
  create(
    @Request() request: AuthenticatedRequest,
    @Body() dto: CreateCreditDto,
  ): Promise<ServiceResponse<CreditWithRelationsResponse>> {
    return this.creditsService.create(
      request.user.userId,
      request.user.tenantId,
      dto,
    );
  }

  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
    @Query('status') status?: string,
  ): Promise<ServiceResponse<CreditWithRelationsResponse[]>> {
    return this.creditsService.findAll(
      request.user.userId,
      request.user.tenantId,
      status,
    );
  }

  @Get(':id')
  findOne(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<CreditWithRelationsResponse>> {
    return this.creditsService.findOne(
      request.user.userId,
      request.user.tenantId,
      id,
    );
  }

  @Patch(':id')
  update(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCreditDto,
  ): Promise<ServiceResponse<CreditWithRelationsResponse>> {
    return this.creditsService.update(
      request.user.userId,
      request.user.tenantId,
      id,
      dto,
    );
  }

  @Delete(':id')
  remove(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ServiceResponse<CreditResponse>> {
    return this.creditsService.remove(
      request.user.userId,
      request.user.tenantId,
      id,
    );
  }

  @Post(':id/installments/:installmentId/pay')
  payInstallment(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('installmentId', ParseUUIDPipe) installmentId: string,
  ): Promise<ServiceResponse<CreditInstallmentResponse>> {
    return this.creditsService.payInstallment(
      request.user.userId,
      request.user.tenantId,
      id,
      installmentId,
    );
  }
}

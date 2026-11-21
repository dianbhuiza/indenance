import { Controller, Get, Request } from '@nestjs/common';
import type { CategoryResponse, ServiceResponse } from '@indenance/contracts';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { CategoriesService } from './categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
  ): Promise<ServiceResponse<CategoryResponse[]>> {
    return this.categoriesService.findAll(request.user.tenantId);
  }
}

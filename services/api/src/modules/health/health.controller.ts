import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import type { HealthResponse, ServiceResponse } from '@indenance/contracts';
import { Public } from '../auth/guards/public.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async check(): Promise<ServiceResponse<HealthResponse>> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', timestamp: new Date() };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        timestamp: new Date(),
      });
    }
  }
}

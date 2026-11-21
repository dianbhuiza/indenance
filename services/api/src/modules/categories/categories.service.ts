import type { CategoryIconKey } from '@indenance/contracts';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { Category } from '../../generated/prisma/client';
import { assertTenant } from '../shared/assert-tenant';
import { PrismaService } from '../prisma/prisma.service';

export const DEFAULT_CATEGORIES: {
  name: string;
  icon: CategoryIconKey;
  color: string;
}[] = [
  { name: 'Alimentación', icon: 'ShoppingCart', color: '#14b8a6' },
  { name: 'Transporte', icon: 'Car', color: '#f97316' },
  { name: 'Entretenimiento', icon: 'Clapperboard', color: '#8b5cf6' },
  { name: 'Salud', icon: 'Pill', color: '#f43f5e' },
  { name: 'Servicios', icon: 'Smartphone', color: '#f59e0b' },
  { name: 'Educación', icon: 'GraduationCap', color: '#10b981' },
  { name: 'Hogar', icon: 'House', color: '#3b82f6' },
  { name: 'Otros', icon: 'Pin', color: '#a8a29e' },
  { name: 'Salario', icon: 'Wallet', color: '#10b981' },
  { name: 'Freelance', icon: 'Laptop', color: '#14b8a6' },
];

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string | null): Promise<Category[]> {
    assertTenant(tenantId);
    return this.prisma.category.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
  }

  async seedDefaults(
    tenantId: string,
    db?: Prisma.TransactionClient,
  ): Promise<void> {
    const client: Prisma.TransactionClient = db ?? this.prisma;
    await client.category.createMany({
      data: DEFAULT_CATEGORIES.map(({ name, icon, color }) => ({
        name,
        icon,
        color,
        tenantId,
      })),
    });
  }
}

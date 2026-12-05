import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { addDays, endOfDay, format } from 'date-fns';
import { AppConfig } from '../../config/app.config';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class CreditRemindersScheduler implements OnModuleInit {
  private readonly logger = new Logger(CreditRemindersScheduler.name);
  private running = false;

  constructor(
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    private readonly mail: MailService,
  ) {}

  onModuleInit(): void {
    const job = new CronJob(this.config.creditReminderCron, () => {
      void this.processReminders();
    });
    this.schedulerRegistry.addCronJob('credit-reminders', job);
    job.start();
    this.logger.log(
      `Credit reminders scheduler started with cron '${this.config.creditReminderCron}'`,
    );
  }

  /**
   * Creates at most one notification per (installment, type) and sends the
   * matching email only for the newly created rows. `reminderDaysBefore` is a
   * per-credit setting, so the window is evaluated per credit.
   */
  async processReminders(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const now = new Date();
      const todayEnd = endOfDay(now);
      const horizon = endOfDay(addDays(now, 60));

      const credits = await this.prisma.credit.findMany({
        where: {
          status: 'ACTIVE',
          deletedAt: null,
          installmentRecords: {
            some: { status: 'PENDING', dueAt: { lte: horizon } },
          },
        },
        include: {
          account: { include: { user: true } },
          installmentRecords: {
            where: { status: 'PENDING', dueAt: { lte: horizon } },
            orderBy: { number: 'asc' },
            take: 1,
          },
        },
      });

      for (const credit of credits) {
        const installment = credit.installmentRecords[0];
        if (!installment) continue;

        const windowEnd = endOfDay(addDays(now, credit.reminderDaysBefore));
        if (installment.dueAt > windowEnd) continue;

        const isDue = installment.dueAt <= todayEnd;
        const type = isDue
          ? 'CREDIT_INSTALLMENT_DUE'
          : 'CREDIT_INSTALLMENT_REMINDER';
        const existing = await this.prisma.notification.findFirst({
          where: { creditInstallmentId: installment.id, type },
        });
        if (existing) continue;

        const creditName = credit.name ?? 'Crédito';
        const dueAt = format(installment.dueAt, 'dd/MM/yyyy');
        const title = isDue ? 'Cuota vencida' : 'Recordatorio de pago';
        const body = `Cuota #${installment.number} de "${creditName}" ${
          isDue ? 'venció' : 'vence'
        } el ${dueAt}.`;

        try {
          await this.prisma.notification.create({
            data: {
              userId: credit.account.userId,
              tenantId: credit.tenantId,
              type,
              title,
              body,
              creditId: credit.id,
              creditInstallmentId: installment.id,
              dueAt: installment.dueAt,
            },
          });
        } catch (error) {
          this.logger.error(
            `Failed to create reminder for installment ${installment.id}`,
            error instanceof Error ? error.stack : String(error),
          );
          continue;
        }

        try {
          await this.mail.sendCreditReminderEmail(
            credit.account.user.email,
            credit.account.user.name ?? undefined,
            {
              creditName,
              installmentNumber: installment.number,
              amount: installment.amount,
              currency: credit.account.currency,
              dueAt: installment.dueAt,
              isDue,
            },
          );
        } catch (error) {
          this.logger.error(
            `Failed to send reminder email for installment ${installment.id}`,
            error instanceof Error ? error.stack : String(error),
          );
        }
      }
    } catch (error) {
      this.logger.error(
        'Failed to process credit reminders',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      this.running = false;
    }
  }
}

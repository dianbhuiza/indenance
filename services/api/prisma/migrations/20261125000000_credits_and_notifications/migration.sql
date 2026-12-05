-- Remove the previous loans domain (fresh start, no data migration)
DROP TABLE IF EXISTS "LoanInstallment" CASCADE;
DROP TABLE IF EXISTS "Loan" CASCADE;

ALTER TABLE "PlannedTransaction" DROP COLUMN IF EXISTS "loanId";
ALTER TABLE "PlannedTransactionAlert" DROP COLUMN IF EXISTS "loanInstallmentId";

DROP TYPE IF EXISTS "LoanInstallmentStatus";
DROP TYPE IF EXISTS "LoanStatus";

-- Account: credit card support
CREATE TYPE "AccountKind" AS ENUM ('DEBIT', 'CREDIT');

ALTER TABLE "Account"
ADD COLUMN "kind" "AccountKind" NOT NULL DEFAULT 'DEBIT',
ADD COLUMN "creditLimit" INTEGER,
ADD COLUMN "statementCutoffDay" INTEGER,
ADD COLUMN "paymentDueDay" INTEGER;

-- Credit domain
CREATE TYPE "CreditType" AS ENUM ('PERSONAL', 'CARD');
CREATE TYPE "InterestType" AS ENUM ('SIMPLE', 'COMPOUND', 'FIXED_TOTAL');
CREATE TYPE "CreditStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED');
CREATE TYPE "CreditInstallmentStatus" AS ENUM ('PENDING', 'PAID');

CREATE TABLE "Credit" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "type" "CreditType" NOT NULL DEFAULT 'PERSONAL',
    "accountId" TEXT NOT NULL,
    "paymentAccountId" TEXT,
    "tenantId" TEXT NOT NULL,
    "principal" INTEGER NOT NULL,
    "interestType" "InterestType" NOT NULL DEFAULT 'SIMPLE',
    "interestRate" DOUBLE PRECISION,
    "compoundingInterval" "Interval",
    "interestPeriods" INTEGER,
    "totalRepayment" INTEGER NOT NULL,
    "interestAmount" INTEGER NOT NULL,
    "installments" INTEGER NOT NULL,
    "installmentAmount" INTEGER NOT NULL,
    "interval" "Interval" NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "firstDueDate" TIMESTAMP(3) NOT NULL,
    "statementCutoffDay" INTEGER,
    "paymentDueDay" INTEGER,
    "reminderDaysBefore" INTEGER NOT NULL DEFAULT 3,
    "status" "CreditStatus" NOT NULL DEFAULT 'ACTIVE',
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "categoryId" TEXT,

    CONSTRAINT "Credit_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CreditInstallment" (
    "id" TEXT NOT NULL,
    "creditId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "dueAt" TIMESTAMP(3) NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" "CreditInstallmentStatus" NOT NULL DEFAULT 'PENDING',
    "paidAt" TIMESTAMP(3),
    "transactionId" TEXT,

    CONSTRAINT "CreditInstallment_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Credit_tenantId_idx" ON "Credit"("tenantId");
CREATE INDEX "Credit_accountId_idx" ON "Credit"("accountId");
CREATE UNIQUE INDEX "CreditInstallment_transactionId_key" ON "CreditInstallment"("transactionId");
CREATE INDEX "CreditInstallment_creditId_status_idx" ON "CreditInstallment"("creditId", "status");
CREATE INDEX "CreditInstallment_dueAt_status_idx" ON "CreditInstallment"("dueAt", "status");
CREATE UNIQUE INDEX "CreditInstallment_creditId_number_key" ON "CreditInstallment"("creditId", "number");

ALTER TABLE "PlannedTransaction" ADD COLUMN "creditId" TEXT;
ALTER TABLE "PlannedTransactionAlert" ADD COLUMN "creditInstallmentId" TEXT;

CREATE UNIQUE INDEX "PlannedTransaction_creditId_key" ON "PlannedTransaction"("creditId");

ALTER TABLE "PlannedTransaction" ADD CONSTRAINT "PlannedTransaction_creditId_fkey"
FOREIGN KEY ("creditId") REFERENCES "Credit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PlannedTransactionAlert" ADD CONSTRAINT "PlannedTransactionAlert_creditInstallmentId_fkey"
FOREIGN KEY ("creditInstallmentId") REFERENCES "CreditInstallment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Credit" ADD CONSTRAINT "Credit_accountId_fkey"
FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Credit" ADD CONSTRAINT "Credit_paymentAccountId_fkey"
FOREIGN KEY ("paymentAccountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Credit" ADD CONSTRAINT "Credit_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Credit" ADD CONSTRAINT "Credit_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "CreditInstallment" ADD CONSTRAINT "CreditInstallment_creditId_fkey"
FOREIGN KEY ("creditId") REFERENCES "Credit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CreditInstallment" ADD CONSTRAINT "CreditInstallment_transactionId_fkey"
FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Notifications
CREATE TYPE "NotificationType" AS ENUM ('CREDIT_INSTALLMENT_REMINDER', 'CREDIT_INSTALLMENT_DUE');

CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "creditId" TEXT,
    "creditInstallmentId" TEXT,
    "dueAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Notification_creditInstallmentId_type_key" ON "Notification"("creditInstallmentId", "type");
CREATE INDEX "Notification_userId_readAt_idx" ON "Notification"("userId", "readAt");
CREATE INDEX "Notification_tenantId_createdAt_idx" ON "Notification"("tenantId", "createdAt");

ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Notification" ADD CONSTRAINT "Notification_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Notification" ADD CONSTRAINT "Notification_creditId_fkey"
FOREIGN KEY ("creditId") REFERENCES "Credit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Notification" ADD CONSTRAINT "Notification_creditInstallmentId_fkey"
FOREIGN KEY ("creditInstallmentId") REFERENCES "CreditInstallment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

declare const isoDateBrand: unique symbol;

/**
 * Fecha tal como llega en el wire JSON (ISO 8601 string). Prisma devuelve
 * `Date` en el servidor; la serialización de Express la convierte en string.
 * El brand obliga a marcar los campos de fecha en los contratos para poder
 * distinguirlos de los strings comunes.
 */
export type IsoDate = string & { readonly [isoDateBrand]: 'iso' };

/**
 * Forma que el servicio puede devolver para cumplir el contrato `T`.
 * Se usa SOLO en controllers: libera `IsoDate` para aceptar el `Date` de
 * Prisma, sin aflojar el resto de campos (un cambio de tipo, un campo
 * renombrado o ausente sigue produciendo error de compilación).
 */
export type ServiceResponse<T> = T extends IsoDate
  ? IsoDate | Date
  : T extends readonly (infer U)[]
    ? ServiceResponse<U>[]
    : T extends object
      ? { [K in keyof T]: ServiceResponse<T[K]> }
      : T;

/**
 * Forma que un DTO debe implementar para cumplir el payload `T`.
 * Los campos de fecha aceptan `Date` (tras `@Type(() => Date)`) o `string`
 * (con `@IsDateString`), que es como se validan hoy en la API.
 */
export type AsDto<T> = T extends IsoDate
  ? Date | string
  : T extends readonly (infer U)[]
    ? AsDto<U>[]
    : T extends object
      ? { [K in keyof T]: AsDto<T[K]> }
      : T;

export type TransactionType = 'INCOME' | 'EXPENSE';
export type Interval = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
export type Role = 'USER' | 'ADMIN';
export type PlannedTransactionStatus = 'ACTIVE' | 'COMPLETED';
export type PlannedTransactionAlertStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type AccountKind = 'DEBIT' | 'CREDIT';
export type CreditType = 'PERSONAL' | 'CARD';
export type InterestType = 'SIMPLE' | 'COMPOUND' | 'FIXED_TOTAL';
export type CreditStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type CreditInstallmentStatus = 'PENDING' | 'PAID';
export type NotificationType =
  | 'CREDIT_INSTALLMENT_REMINDER'
  | 'CREDIT_INSTALLMENT_DUE';

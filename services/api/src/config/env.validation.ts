import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
  validateSync,
} from 'class-validator';

const DATABASE_URL_PATTERN = /^(postgres(ql)?|prisma):\/\//i;

class EnvironmentVariables {
  @IsOptional()
  @IsEnum(['development', 'test', 'production'])
  NODE_ENV?: string;

  @IsString()
  @IsNotEmpty()
  @Matches(DATABASE_URL_PATTERN, {
    message: 'DATABASE_URL must be a PostgreSQL or Prisma connection URL',
  })
  DATABASE_URL!: string;

  @ValidateIf(
    (o: EnvironmentVariables) =>
      o.NODE_ENV === 'production' || o.DIRECT_URL !== undefined,
  )
  @IsString()
  @IsNotEmpty()
  @Matches(DATABASE_URL_PATTERN, {
    message: 'DIRECT_URL must be a PostgreSQL or Prisma connection URL',
  })
  DIRECT_URL?: string;

  @ValidateIf(
    (o: EnvironmentVariables) =>
      o.NODE_ENV === 'production' || o.JWT_SECRET !== undefined,
  )
  @IsString()
  @IsNotEmpty()
  @MinLength(32)
  JWT_SECRET?: string;

  @ValidateIf((o: EnvironmentVariables) => o.NODE_ENV === 'production')
  @IsString()
  @IsNotEmpty()
  FRONTEND_URL?: string;

  @IsOptional()
  @IsString()
  JWT_EXPIRES_IN?: string;

  @IsOptional()
  @IsString()
  JWT_REFRESH_EXPIRES_IN?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_ID?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_SECRET?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CALLBACK_URL?: string;

  @IsOptional()
  @IsString()
  RESEND_API_KEY?: string;

  @IsOptional()
  @IsString()
  EMAIL_FROM?: string;

  @IsOptional()
  @IsString()
  PLANNED_TX_CRON?: string;

  @IsOptional()
  @IsString()
  ADMIN_EMAILS?: string;

  @IsOptional()
  @IsNumber()
  PORT?: number;
}

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    const details = errors
      .map((error) =>
        error.constraints
          ? Object.values(error.constraints).join(', ')
          : `Invalid value for ${error.property}`,
      )
      .join('\n');
    throw new Error(`Invalid environment variables:\n${details}`);
  }

  return validated;
}

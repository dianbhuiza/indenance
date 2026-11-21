import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import type { AsDto, RefreshTokenPayload } from '@indenance/contracts';

export class RefreshTokenDto implements AsDto<RefreshTokenPayload> {
  @ApiPropertyOptional({
    description:
      'Refresh token. Solo se acepta cuando la petición viaja con el header X-Client-Platform: native; los clientes web lo envían en la cookie httpOnly.',
    maxLength: 512,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  refreshToken?: string;
}

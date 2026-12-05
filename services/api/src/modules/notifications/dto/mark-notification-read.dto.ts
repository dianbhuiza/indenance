import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';
import type { AsDto, MarkNotificationReadPayload } from '@indenance/contracts';

export class MarkNotificationReadDto implements AsDto<MarkNotificationReadPayload> {
  @ApiProperty({ example: true })
  @IsBoolean()
  read!: boolean;
}

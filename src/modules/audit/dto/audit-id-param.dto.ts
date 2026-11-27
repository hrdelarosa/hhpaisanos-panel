import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AuditIdParamDto {
  @IsUUID('7')
  @ApiProperty({ format: 'uuid' })
  id!: string;
}

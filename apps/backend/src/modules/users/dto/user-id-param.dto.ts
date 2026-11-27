import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class UserIdParamDto {
  @IsUUID('7')
  @ApiProperty({ format: 'uuid' })
  id!: string;
}

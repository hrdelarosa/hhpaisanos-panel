import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ChangeUserStatusDto {
  @IsBoolean()
  @ApiProperty({ example: true })
  isActive!: boolean;
}

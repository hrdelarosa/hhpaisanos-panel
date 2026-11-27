import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional, ValidateIf } from 'class-validator';
import { TrimmedText } from '../../../common/dto/operational-fields';

export class CreateAttentionModuleDto {
  @ApiProperty()
  @TrimmedText(150)
  name!: string;

  @ApiProperty()
  @TrimmedText(150)
  municipality!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @TrimmedText(300)
  location?: string | null;

  @ApiPropertyOptional({ type: Boolean })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAttentionModuleDto extends PartialType(
  CreateAttentionModuleDto,
  {
    skipNullProperties: false,
  },
) {}

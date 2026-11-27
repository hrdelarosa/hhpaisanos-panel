import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { TrimmedText } from '../../../common/dto/operational-fields';

export class CreateAttentionConceptDto {
  @ApiProperty()
  @TrimmedText(50)
  code!: string;

  @ApiProperty()
  @TrimmedText(200)
  name!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @TrimmedText(500)
  description?: string | null;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  displayOrder!: number;

  @ApiPropertyOptional({ type: Boolean })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsBoolean()
  requiresDescription?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAttentionConceptDto extends PartialType(
  CreateAttentionConceptDto,
  {
    skipNullProperties: false,
  },
) {}

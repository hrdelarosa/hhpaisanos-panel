import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsObject,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  OperationalDate,
  TrimmedText,
} from '../../../common/dto/operational-fields';
import { PageQueryDto } from '../../../common/dto/page-query.dto';

export class AttentionReportDetailDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('7')
  conceptId!: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  quantity!: number;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @TrimmedText(1000)
  description?: string | null;
}

export class CreateAttentionReportDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('7')
  assignmentId!: string;

  @ApiProperty({ format: 'date' })
  @OperationalDate()
  reportDate!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @TrimmedText(2000)
  notes?: string | null;

  @ApiProperty({ type: [AttentionReportDetailDto], maxItems: 100 })
  @IsArray()
  @ArrayMaxSize(100)
  @ArrayUnique((detail: AttentionReportDetailDto | null) => detail?.conceptId)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => AttentionReportDetailDto)
  details!: AttentionReportDetailDto[];
}

export class UpdateAttentionReportDto extends PartialType(
  CreateAttentionReportDto,
  {
    skipNullProperties: false,
  },
) {}

export class ListAttentionReportsQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  assignmentId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  operationId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  observerId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  moduleId?: string;

  @ApiPropertyOptional({ format: 'date' })
  @IsOptional()
  @OperationalDate()
  dateFrom?: string;

  @ApiPropertyOptional({ format: 'date' })
  @IsOptional()
  @OperationalDate()
  dateTo?: string;
}

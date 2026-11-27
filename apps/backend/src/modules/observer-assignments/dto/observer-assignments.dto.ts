import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { OperationalDate } from '../../../common/dto/operational-fields';
import { PageQueryDto } from '../../../common/dto/page-query.dto';

export class CreateObserverAssignmentDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('7')
  observerId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID('7')
  operationId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID('7')
  moduleId!: string;

  @ApiProperty({ format: 'date' })
  @OperationalDate()
  startDate!: string;

  @ApiPropertyOptional({ type: String, format: 'date', nullable: true })
  @IsOptional()
  @OperationalDate()
  endDate?: string | null;
}

export class UpdateObserverAssignmentDto extends PartialType(
  CreateObserverAssignmentDto,
  {
    skipNullProperties: false,
  },
) {}

export class ListObserverAssignmentsQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  observerId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  operationId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  moduleId?: string;
}

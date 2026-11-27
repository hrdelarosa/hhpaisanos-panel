import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { OperationalDate } from '../../../common/dto/operational-fields';
import { PageQueryDto } from '../../../common/dto/page-query.dto';
import {
  operationSeasons,
  operationStatuses,
  type OperationSeason,
  type OperationStatus,
} from '../../../database/schema';

export class CreateOperationDto {
  @ApiProperty({ enum: operationSeasons })
  @IsIn(operationSeasons)
  season!: OperationSeason;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(9999)
  year!: number;

  @ApiProperty({ format: 'date' })
  @OperationalDate()
  startDate!: string;

  @ApiProperty({ format: 'date' })
  @OperationalDate()
  endDate!: string;
}

export class UpdateOperationDto extends PartialType(CreateOperationDto, {
  skipNullProperties: false,
}) {}

export class ListOperationsQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ enum: operationStatuses })
  @IsOptional()
  @IsIn(operationStatuses)
  status?: OperationStatus;

  @ApiPropertyOptional({ enum: operationSeasons })
  @IsOptional()
  @IsIn(operationSeasons)
  season?: OperationSeason;
}

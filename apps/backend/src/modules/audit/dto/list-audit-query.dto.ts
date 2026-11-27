import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDate, IsIn, IsOptional, IsUUID } from 'class-validator';
import { AuditAction } from '../constants/audit-actions';
import { AuditEntityType } from '../constants/audit-entity-types';
import { PageQueryDto } from '../../../common/dto/page-query.dto';

export class ListAuditQueryDto extends PageQueryDto {
  @IsOptional()
  @IsIn(Object.values(AuditAction))
  @ApiPropertyOptional({
    enum: Object.values(AuditAction),
  })
  action?: AuditAction;

  @IsOptional()
  @IsIn(Object.values(AuditEntityType))
  @ApiPropertyOptional({
    enum: Object.values(AuditEntityType),
  })
  entityType?: AuditEntityType;

  @IsOptional()
  @IsUUID('7')
  @ApiPropertyOptional({ format: 'uuid' })
  entityId?: string;

  @IsOptional()
  @IsUUID('7')
  @ApiPropertyOptional({ format: 'uuid' })
  userId?: string;

  @IsOptional()
  @IsUUID('7')
  @ApiPropertyOptional({ format: 'uuid' })
  sessionId?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? new Date(value) : value,
  )
  @IsDate()
  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
  })
  createdFrom?: Date;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? new Date(value) : value,
  )
  @IsDate()
  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
  })
  createdTo?: Date;
}

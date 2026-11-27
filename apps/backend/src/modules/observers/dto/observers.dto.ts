import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional, ValidateIf } from 'class-validator';
import { TrimmedText } from '../../../common/dto/operational-fields';

export class CreateObserverDto {
  @ApiProperty()
  @TrimmedText(100)
  firstName!: string;

  @ApiProperty()
  @TrimmedText(100)
  paternalLastName!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @TrimmedText(100)
  maternalLastName?: string | null;

  @ApiPropertyOptional({ type: Boolean })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateObserverDto extends PartialType(CreateObserverDto, {
  skipNullProperties: false,
}) {}

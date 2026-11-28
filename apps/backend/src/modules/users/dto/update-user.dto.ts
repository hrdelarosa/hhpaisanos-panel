import { ApiPropertyOptional } from '@nestjs/swagger';
import { USER_CONSTRAINTS } from '@hhpaisanos/shared';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { normalizeUsername } from '../../../common/utils/normalize-username.util';

export class UpdateUserDto {
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @ApiPropertyOptional({
    example: 'enlace.guerrero',
    minLength: USER_CONSTRAINTS.username.minLength,
    maxLength: USER_CONSTRAINTS.username.maxLength,
  })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeUsername(value) : value,
  )
  @IsNotEmpty()
  @MinLength(USER_CONSTRAINTS.username.minLength)
  @MaxLength(USER_CONSTRAINTS.username.maxLength)
  @Matches(/^[a-z0-9._-]+$/, {
    message:
      'username solo puede contener letras, números, puntos, guiones y guiones bajos',
  })
  username?: string;

  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @ApiPropertyOptional({
    minLength: USER_CONSTRAINTS.fullName.minLength,
    maxLength: USER_CONSTRAINTS.fullName.maxLength,
  })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @MinLength(USER_CONSTRAINTS.fullName.minLength)
  @MaxLength(USER_CONSTRAINTS.fullName.maxLength)
  fullName?: string;
}

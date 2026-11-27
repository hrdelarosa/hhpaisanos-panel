import { ApiPropertyOptional } from '@nestjs/swagger';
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
    minLength: 3,
    maxLength: 50,
  })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeUsername(value) : value,
  )
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-z0-9._-]+$/, {
    message:
      'username solo puede contener letras, números, puntos, guiones y guiones bajos',
  })
  username?: string;

  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @ApiPropertyOptional({
    minLength: 3,
    maxLength: 150,
  })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  fullName?: string;
}

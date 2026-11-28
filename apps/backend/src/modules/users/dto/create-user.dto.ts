import { ApiProperty } from '@nestjs/swagger';
import { USER_CONSTRAINTS } from '@hhpaisanos/shared';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { normalizeUsername } from '../../../common/utils/normalize-username.util';

export class CreateUserDto {
  @IsString()
  @ApiProperty({
    example: 'enlace.guerrero',
    minLength: USER_CONSTRAINTS.username.minLength,
    maxLength: USER_CONSTRAINTS.username.maxLength,
  })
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
  username!: string;

  @IsString()
  @ApiProperty({
    example: 'Enlace Guerrero',
    minLength: USER_CONSTRAINTS.fullName.minLength,
    maxLength: USER_CONSTRAINTS.fullName.maxLength,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @MinLength(USER_CONSTRAINTS.fullName.minLength)
  @MaxLength(USER_CONSTRAINTS.fullName.maxLength)
  fullName!: string;

  @IsString()
  @ApiProperty({
    minLength: USER_CONSTRAINTS.createPassword.minLength,
    maxLength: USER_CONSTRAINTS.createPassword.maxLength,
    writeOnly: true,
  })
  @IsNotEmpty()
  @MinLength(USER_CONSTRAINTS.createPassword.minLength)
  @MaxLength(USER_CONSTRAINTS.createPassword.maxLength)
  password!: string;
}

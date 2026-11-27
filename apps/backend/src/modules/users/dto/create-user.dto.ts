import { ApiProperty } from '@nestjs/swagger';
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
    minLength: 3,
    maxLength: 50,
  })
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
  username!: string;

  @IsString()
  @ApiProperty({
    example: 'Enlace Guerrero',
    minLength: 3,
    maxLength: 150,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  fullName!: string;

  @IsString()
  @ApiProperty({
    minLength: 15,
    maxLength: 128,
    writeOnly: true,
  })
  @IsNotEmpty()
  @MinLength(15)
  @MaxLength(128)
  password!: string;
}

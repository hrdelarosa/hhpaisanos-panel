import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { normalizeUsername } from '../../../common/utils/normalize-username.util';

export class LoginDto {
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
  @Matches(/^[a-z0-9._-]+$/)
  username!: string;

  @IsString()
  @ApiProperty({
    minLength: 8,
    maxLength: 128,
    writeOnly: true,
  })
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}

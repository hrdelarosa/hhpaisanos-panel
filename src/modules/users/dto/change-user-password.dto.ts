import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangeUserPasswordDto {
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

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @ApiProperty({
    maxLength: 128,
    writeOnly: true,
  })
  @IsNotEmpty()
  @MaxLength(128)
  currentPassword!: string;

  @IsString()
  @ApiProperty({
    minLength: 15,
    maxLength: 128,
    writeOnly: true,
  })
  @IsNotEmpty()
  @MinLength(15)
  @MaxLength(128)
  newPassword!: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { USER_CONSTRAINTS } from '@hhpaisanos/shared';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangeUserPasswordDto {
  @IsString()
  @ApiProperty({
    minLength: USER_CONSTRAINTS.changePassword.minLength,
    maxLength: USER_CONSTRAINTS.changePassword.maxLength,
    writeOnly: true,
  })
  @IsNotEmpty()
  @MinLength(USER_CONSTRAINTS.changePassword.minLength)
  @MaxLength(USER_CONSTRAINTS.changePassword.maxLength)
  password!: string;
}

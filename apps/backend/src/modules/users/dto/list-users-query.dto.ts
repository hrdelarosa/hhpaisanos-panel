import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { ActivePageQueryDto } from '../../../common/dto/active-page-query.dto';
import { TrimmedText } from '../../../common/dto/operational-fields';

export class ListUsersQueryDto extends ActivePageQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @TrimmedText(150)
  search?: string;
}

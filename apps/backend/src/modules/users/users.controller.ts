import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { mapPage } from '../../common/presenters/page.presenter';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import { ChangeUserPasswordDto } from './dto/change-user-password.dto';
import { ChangeUserStatusDto } from './dto/change-user-status.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserIdParamDto } from './dto/user-id-param.dto';
import { toUserResponse } from './presenters/user.presenter';
import { UsersService } from './users.service';

@ApiTags('Usuarios')
@ApiCookieAuth('session')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios' })
  async findAll(@Query() query: ListUsersQueryDto) {
    return mapPage(await this.usersService.findAll(query), toUserResponse);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar usuario' })
  async findOne(@Param() { id }: UserIdParamDto) {
    return toUserResponse(await this.usersService.findById(id));
  }

  @Post()
  @ApiOperation({ summary: 'Crear usuario' })
  async create(
    @Body() dto: CreateUserDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toUserResponse(await this.usersService.create(dto, actor));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar usuario' })
  async update(
    @Param() { id }: UserIdParamDto,
    @Body() dto: UpdateUserDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toUserResponse(await this.usersService.update(id, dto, actor));
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Activar o desactivar usuario' })
  async changeStatus(
    @Param() { id }: UserIdParamDto,
    @Body() dto: ChangeUserStatusDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toUserResponse(await this.usersService.changeStatus(id, dto, actor));
  }

  @Patch(':id/password')
  @ApiOperation({
    summary: 'Restablecer contraseña y revocar las sesiones del usuario',
  })
  async changePassword(
    @Param() { id }: UserIdParamDto,
    @Body() dto: ChangeUserPasswordDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toUserResponse(
      await this.usersService.changePassword(id, dto, actor),
    );
  }
}

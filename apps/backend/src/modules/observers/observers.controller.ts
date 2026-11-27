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
import { ActivePageQueryDto } from '../../common/dto/active-page-query.dto';
import { ResourceIdParamDto } from '../../common/dto/resource-id-param.dto';
import { mapPage } from '../../common/presenters/page.presenter';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import { ObserversService } from './observers.service';
import { CreateObserverDto, UpdateObserverDto } from './dto/observers.dto';
import { toObserverResponse } from './presenters/observers.presenter';

@ApiTags('Observadores')
@ApiCookieAuth('session')
@Controller('observers')
export class ObserversController {
  constructor(private readonly service: ObserversService) {}

  @Get()
  @ApiOperation({ summary: 'Listar observadores' })
  async findAll(@Query() query: ActivePageQueryDto) {
    return mapPage(await this.service.findAll(query), toObserverResponse);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar observador' })
  async findOne(@Param() { id }: ResourceIdParamDto) {
    return toObserverResponse(await this.service.findById(id));
  }

  @Post()
  @ApiOperation({ summary: 'Crear observador' })
  async create(
    @Body() dto: CreateObserverDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toObserverResponse(await this.service.create(dto, actor));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar observador' })
  async update(
    @Param() { id }: ResourceIdParamDto,
    @Body() dto: UpdateObserverDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toObserverResponse(await this.service.update(id, dto, actor));
  }
}

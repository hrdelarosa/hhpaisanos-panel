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
import { AttentionModulesService } from './attention-modules.service';
import {
  CreateAttentionModuleDto,
  UpdateAttentionModuleDto,
} from './dto/attention-modules.dto';
import { toAttentionModuleResponse } from './presenters/attention-modules.presenter';

@ApiTags('Módulos de atención')
@ApiCookieAuth('session')
@Controller('attention-modules')
export class AttentionModulesController {
  constructor(private readonly service: AttentionModulesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar módulos de atención' })
  async findAll(@Query() query: ActivePageQueryDto) {
    return mapPage(
      await this.service.findAll(query),
      toAttentionModuleResponse,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar módulo de atención' })
  async findOne(@Param() { id }: ResourceIdParamDto) {
    return toAttentionModuleResponse(await this.service.findById(id));
  }

  @Post()
  @ApiOperation({ summary: 'Crear módulo de atención' })
  async create(
    @Body() dto: CreateAttentionModuleDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toAttentionModuleResponse(await this.service.create(dto, actor));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar módulo de atención' })
  async update(
    @Param() { id }: ResourceIdParamDto,
    @Body() dto: UpdateAttentionModuleDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toAttentionModuleResponse(await this.service.update(id, dto, actor));
  }
}

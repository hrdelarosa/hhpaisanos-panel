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
import { AttentionConceptsService } from './attention-concepts.service';
import {
  CreateAttentionConceptDto,
  UpdateAttentionConceptDto,
} from './dto/attention-concepts.dto';
import { toAttentionConceptResponse } from './presenters/attention-concepts.presenter';

@ApiTags('Conceptos de atención')
@ApiCookieAuth('session')
@Controller('attention-concepts')
export class AttentionConceptsController {
  constructor(private readonly service: AttentionConceptsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar conceptos de atención' })
  async findAll(@Query() query: ActivePageQueryDto) {
    return mapPage(
      await this.service.findAll(query),
      toAttentionConceptResponse,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar concepto de atención' })
  async findOne(@Param() { id }: ResourceIdParamDto) {
    return toAttentionConceptResponse(await this.service.findById(id));
  }

  @Post()
  @ApiOperation({ summary: 'Crear concepto de atención' })
  async create(
    @Body() dto: CreateAttentionConceptDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toAttentionConceptResponse(await this.service.create(dto, actor));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar concepto de atención' })
  async update(
    @Param() { id }: ResourceIdParamDto,
    @Body() dto: UpdateAttentionConceptDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toAttentionConceptResponse(
      await this.service.update(id, dto, actor),
    );
  }
}

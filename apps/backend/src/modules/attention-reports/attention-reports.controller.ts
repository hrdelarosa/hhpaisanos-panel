import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResourceIdParamDto } from '../../common/dto/resource-id-param.dto';
import { mapPage } from '../../common/presenters/page.presenter';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import { AttentionReportsService } from './attention-reports.service';
import {
  CreateAttentionReportDto,
  ListAttentionReportsQueryDto,
  UpdateAttentionReportDto,
} from './dto/attention-reports.dto';
import { toAttentionReportResponse } from './presenters/attention-reports.presenter';

@ApiTags('Reportes de atención')
@ApiCookieAuth('session')
@Controller('attention-reports')
export class AttentionReportsController {
  constructor(private readonly service: AttentionReportsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar reportes de atención' })
  async findAll(@Query() query: ListAttentionReportsQueryDto) {
    return mapPage(
      await this.service.findAll(query),
      toAttentionReportResponse,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar reporte de atención' })
  async findOne(@Param() { id }: ResourceIdParamDto) {
    return toAttentionReportResponse(await this.service.findById(id));
  }

  @Post()
  @ApiOperation({ summary: 'Crear reporte de atención' })
  async create(
    @Body() dto: CreateAttentionReportDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toAttentionReportResponse(await this.service.create(dto, actor));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar reporte de atención' })
  async update(
    @Param() { id }: ResourceIdParamDto,
    @Body() dto: UpdateAttentionReportDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toAttentionReportResponse(await this.service.update(id, dto, actor));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar reporte de atención' })
  delete(
    @Param() { id }: ResourceIdParamDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return this.service.delete(id, actor);
  }
}

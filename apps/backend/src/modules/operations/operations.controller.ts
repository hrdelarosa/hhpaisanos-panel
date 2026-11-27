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
import { ResourceIdParamDto } from '../../common/dto/resource-id-param.dto';
import { mapPage } from '../../common/presenters/page.presenter';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import {
  CreateOperationDto,
  ListOperationsQueryDto,
  UpdateOperationDto,
} from './dto/operations.dto';
import { OperationsService } from './operations.service';
import { toOperationResponse } from './presenters/operations.presenter';

@ApiTags('Operativos')
@ApiCookieAuth('session')
@Controller('operations')
export class OperationsController {
  constructor(private readonly service: OperationsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar operativos' })
  async findAll(@Query() query: ListOperationsQueryDto) {
    return mapPage(await this.service.findAll(query), toOperationResponse);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar operativo' })
  async findOne(@Param() { id }: ResourceIdParamDto) {
    return toOperationResponse(await this.service.findById(id));
  }

  @Post()
  @ApiOperation({ summary: 'Crear operativo' })
  async create(
    @Body() dto: CreateOperationDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toOperationResponse(await this.service.create(dto, actor));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar operativo' })
  async update(
    @Param() { id }: ResourceIdParamDto,
    @Body() dto: UpdateOperationDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toOperationResponse(await this.service.update(id, dto, actor));
  }

  @Patch(':id/open')
  @ApiOperation({ summary: 'Abrir operativo' })
  async open(
    @Param() { id }: ResourceIdParamDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toOperationResponse(
      await this.service.changeStatus(id, 'active', actor),
    );
  }

  @Patch(':id/close')
  @ApiOperation({ summary: 'Cerrar operativo' })
  async close(
    @Param() { id }: ResourceIdParamDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toOperationResponse(
      await this.service.changeStatus(id, 'closed', actor),
    );
  }
}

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
  CreateObserverAssignmentDto,
  ListObserverAssignmentsQueryDto,
  UpdateObserverAssignmentDto,
} from './dto/observer-assignments.dto';
import { ObserverAssignmentsService } from './observer-assignments.service';
import { toObserverAssignmentResponse } from './presenters/observer-assignments.presenter';

@ApiTags('Asignaciones de observadores')
@ApiCookieAuth('session')
@Controller('observer-assignments')
export class ObserverAssignmentsController {
  constructor(private readonly service: ObserverAssignmentsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar asignaciones de observadores' })
  async findAll(@Query() query: ListObserverAssignmentsQueryDto) {
    return mapPage(
      await this.service.findAll(query),
      toObserverAssignmentResponse,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar asignación de observador' })
  async findOne(@Param() { id }: ResourceIdParamDto) {
    return toObserverAssignmentResponse(await this.service.findById(id));
  }

  @Post()
  @ApiOperation({ summary: 'Crear asignación de observador' })
  async create(
    @Body() dto: CreateObserverAssignmentDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toObserverAssignmentResponse(await this.service.create(dto, actor));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar asignación de observador' })
  async update(
    @Param() { id }: ResourceIdParamDto,
    @Body() dto: UpdateObserverAssignmentDto,
    @CurrentUser() actor: AuthenticatedUserModel,
  ) {
    return toObserverAssignmentResponse(
      await this.service.update(id, dto, actor),
    );
  }
}

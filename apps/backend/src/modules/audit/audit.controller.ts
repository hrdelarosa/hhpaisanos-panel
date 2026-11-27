import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { mapPage } from '../../common/presenters/page.presenter';
import { AuditService } from './audit.service';
import { AuditIdParamDto } from './dto/audit-id-param.dto';
import { ListAuditQueryDto } from './dto/list-audit-query.dto';
import { toAuditLogResponse } from './presenters/audit.presenter';

@ApiTags('Auditoría')
@ApiCookieAuth('session')
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'Consultar la bitácora de auditoría' })
  async findAll(@Query() query: ListAuditQueryDto) {
    return mapPage(await this.auditService.findAll(query), toAuditLogResponse);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un registro de auditoría' })
  async findOne(@Param() { id }: AuditIdParamDto) {
    return toAuditLogResponse(await this.auditService.findById(id));
  }
}

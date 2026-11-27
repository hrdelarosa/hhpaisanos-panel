import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import {
  clearSessionCookie,
  type SessionCookieConfig,
} from '../auth/session-cookie';
import { SessionIdParamDto } from './dto/session-id-param.dto';
import { toSessionsResponse } from './presenters/session.presenter';
import { SessionsService } from './sessions.service';

@ApiTags('Sessions')
@ApiCookieAuth('session')
@Controller('sessions')
export class SessionsController {
  private readonly cookieConfig: SessionCookieConfig;

  constructor(
    private readonly sessionsService: SessionsService,
    configService: ConfigService,
  ) {
    this.cookieConfig = {
      name: configService.getOrThrow<string>('auth.sessionCookieName'),
      secure: configService.getOrThrow<boolean>('auth.secureCookie'),
    };
  }

  @Get()
  @ApiOperation({
    summary: 'Consultar sesiones propias',
  })
  async findAll(@CurrentUser() user: AuthenticatedUserModel) {
    const sessions = await this.sessionsService.findAllForUser(user.userId);

    return toSessionsResponse(sessions, user.sessionId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Revocar una sesión propia',
  })
  async revoke(
    @Param() params: SessionIdParamDto,
    @CurrentUser() user: AuthenticatedUserModel,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.sessionsService.revokeForUser(params.id, user);

    if (params.id === user.sessionId) {
      clearSessionCookie(response, this.cookieConfig);
    }
  }
}

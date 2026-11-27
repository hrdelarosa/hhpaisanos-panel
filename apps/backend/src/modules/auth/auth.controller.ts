import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { SessionsService } from '../sessions/sessions.service';
import type { AuthenticatedUserModel } from './models/authenticated-user.model';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { toAuthenticatedUserResponse } from './presenters/auth.presenter';
import {
  clearSessionCookie,
  setSessionCookie,
  type SessionCookieConfig,
} from './session-cookie';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly cookieConfig: SessionCookieConfig;

  constructor(
    private readonly authService: AuthService,
    private readonly sessionsService: SessionsService,
    configService: ConfigService,
  ) {
    this.cookieConfig = {
      name: configService.getOrThrow<string>('auth.sessionCookieName'),
      secure: configService.getOrThrow<boolean>('auth.secureCookie'),
    };
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({
    default: {
      limit: 10,
      ttl: 60_000,
    },
  })
  @ApiOperation({
    summary: 'Iniciar sesión',
  })
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(dto, {
      ipAddress: request.ip?.slice(0, 45) ?? null,

      userAgent: request.get('user-agent')?.slice(0, 500) ?? null,
    });

    setSessionCookie(
      response,
      result.token,
      result.absoluteExpiresAt,
      this.cookieConfig,
    );

    return toAuthenticatedUserResponse(result.user);
  }

  @Get('me')
  @ApiCookieAuth('session')
  @ApiOperation({
    summary: 'Obtener usuario autenticado',
  })
  me(@CurrentUser() user: AuthenticatedUserModel) {
    return toAuthenticatedUserResponse(user);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCookieAuth('session')
  @ApiOperation({
    summary: 'Cerrar sesión actual',
  })
  async logout(
    @CurrentUser() user: AuthenticatedUserModel,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.sessionsService.revokeCurrent(user);

    clearSessionCookie(response, this.cookieConfig);
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCookieAuth('session')
  @ApiOperation({
    summary: 'Cerrar todas las sesiones',
  })
  async logoutAll(
    @CurrentUser() user: AuthenticatedUserModel,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.sessionsService.revokeAllForUser(user);

    clearSessionCookie(response, this.cookieConfig);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCookieAuth('session')
  @Throttle({
    default: {
      limit: 5,
      ttl: 60_000,
    },
  })
  @ApiOperation({
    summary: 'Cambiar contraseña',
  })
  async changePassword(
    @Body() dto: ChangePasswordDto,
    @CurrentUser() user: AuthenticatedUserModel,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.authService.changePassword(user, dto);

    clearSessionCookie(response, this.cookieConfig);
  }
}

import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { SessionsService } from '../../modules/sessions/sessions.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import type { AuthenticatedRequest } from '../types/authenticated-request.type';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  private readonly cookieName: string;

  constructor(
    private readonly reflector: Reflector,
    private readonly sessionsService: SessionsService,
    configService: ConfigService,
  ) {
    this.cookieName = configService.getOrThrow<string>(
      'auth.sessionCookieName',
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const cookies: unknown = request.cookies;

    const token =
      typeof cookies === 'object' &&
      cookies !== null &&
      this.cookieName in cookies
        ? (cookies as Record<string, unknown>)[this.cookieName]
        : undefined;

    request.user = await this.sessionsService.authenticateToken(token);

    return true;
  }
}

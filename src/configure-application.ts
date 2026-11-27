import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { createOriginProtectionMiddleware } from './common/middleware/origin-protection.middleware';
import { configureSwagger } from './config/swagger.config';

export function configureApplication(app: NestExpressApplication): void {
  const configService = app.get(ConfigService);
  const trustProxyHops = configService.getOrThrow<number>(
    'auth.trustProxyHops',
  );
  const frontendOrigin = configService.getOrThrow<string>(
    'auth.frontendOrigin',
  );
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const port = configService.get<number>('PORT', 3000);
  const allowedOrigins = new Set([new URL(frontendOrigin).origin]);

  if (!isProduction) {
    allowedOrigins.add(`http://localhost:${port}`);
  }

  if (trustProxyHops > 0) app.set('trust proxy', trustProxyHops);

  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({
    origin: configService.getOrThrow<string>('auth.frontendOrigin'),
    credentials: true,
    exposedHeaders: ['Content-Disposition'],
  });
  app.use(createOriginProtectionMiddleware(allowedOrigins));
  app.enableShutdownHooks();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  if (!isProduction) configureSwagger(app);
}

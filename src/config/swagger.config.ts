import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function configureSwagger(app: NestExpressApplication): void {
  const configService = app.get(ConfigService);

  const cookieName = configService.getOrThrow<string>('auth.sessionCookieName');

  const config = new DocumentBuilder()
    .setTitle('Heroínas y Héroes Paisanos API')
    .setDescription(
      'API para la gestión de operativos y atenciones del programa Heroínas y Héroes Paisanos.',
    )
    .setVersion('1.0.0')
    .addCookieAuth(
      cookieName,
      {
        type: 'apiKey',
        in: 'cookie',
      },
      'session',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      withCredentials: true,
    },
  });
}

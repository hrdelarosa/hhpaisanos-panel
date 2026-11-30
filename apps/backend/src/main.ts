import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { RequestHandler } from 'express';
import { resolve } from 'node:path';
import { configureApplication } from './configure-application';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  configureApplication(app);

  const frontendDir = configService.get<string>('FRONTEND_DIST_DIR');
  if (frontendDir) {
    const dist = resolve(frontendDir);
    app.useStaticAssets(dist);

    const serveFrontend: RequestHandler = (request, response, next) => {
      const isPageRequest =
        (request.method === 'GET' || request.method === 'HEAD') &&
        !/^\/api(?:\/|$)/i.test(request.path) &&
        request.get('accept')?.includes('text/html');

      if (isPageRequest) {
        response.sendFile('index.html', { root: dist });
      } else {
        next();
      }
    };
    app.use(serveFrontend);
  }

  await app.listen(port);
}

void bootstrap();

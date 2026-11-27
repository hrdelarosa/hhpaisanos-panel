import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import databaseConfig from '../src/config/database.config';
import { configureApplication } from '../src/configure-application';

describe('Sessions API (e2e)', () => {
  let app: NestExpressApplication<App> | undefined;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(databaseConfig.KEY)
      .useValue({ url: 'file::memory:' })
      .compile();

    app = moduleFixture.createNestApplication<NestExpressApplication<App>>();
    configureApplication(app);
    await app.init();
  });

  it('rechaza una consulta de sesiones sin autenticación', () => {
    return request(app!.getHttpServer()).get('/api/sessions').expect(401);
  });

  afterEach(async () => {
    await app?.close();
  });
});

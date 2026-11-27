import { Test, TestingModule } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import databaseConfig from '../src/config/database.config';
import { configureApplication } from '../src/configure-application';

describe('Backend API (e2e)', () => {
  let app: NestExpressApplication | undefined;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(databaseConfig.KEY)
      .useValue({ url: 'file::memory:' })
      .compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureApplication(app);
    await app.init();
  });

  it('rechaza una consulta de sesiones sin autenticación', () => {
    return request(app!.getHttpServer()).get('/api/sessions').expect(401);
  });

  it('expone el estado público del panel', async () => {
    const response = await request(app!.getHttpServer())
      .get('/api/health')
      .expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      service: 'HH Paisanos Panel Backend',
    });
  });

  it('rechaza contraseñas de inicio de sesión de menos de ocho caracteres', () => {
    return request(app!.getHttpServer())
      .post('/api/auth/login')
      .send({ username: 'primer.usuario', password: 'corta' })
      .expect(400);
  });

  afterEach(async () => {
    await app?.close();
  });
});

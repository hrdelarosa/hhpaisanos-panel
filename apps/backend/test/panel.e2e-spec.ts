import type {
  AttentionReportResponse,
  AuditLogResponse,
  ObserverAssignmentResponse,
  OperationResponse,
  PaginatedResponse,
  UserResponse,
} from '@hhpaisanos/shared';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { resolve } from 'node:path';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import databaseConfig from '../src/config/database.config';
import { configureApplication } from '../src/configure-application';
import { DatabaseService } from '../src/database/database.service';
import { UsersService } from '../src/modules/users/users.service';

const password = 'integration-test-password';

describe('Panel API (e2e)', () => {
  let app: NestExpressApplication;
  let client: ReturnType<typeof request>;
  let owner: UserResponse;
  let cookie: string;

  async function login(username: string, currentPassword = password) {
    const response = await client
      .post('/api/auth/login')
      .send({ username, password: currentPassword })
      .expect(200);
    const cookies = response.get('set-cookie') as string[] | undefined;
    expect(cookies).toHaveLength(1);
    return cookies![0].split(';', 1)[0];
  }

  async function create<T>(resource: string, body: object): Promise<T> {
    const response = await client
      .post(`/api/${resource}`)
      .set('Cookie', cookie)
      .send(body)
      .expect(201);
    return response.body as T;
  }

  beforeEach(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(databaseConfig.KEY)
      .useValue({ url: 'file::memory:' })
      .compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApplication(app);
    await app.init();
    await migrate(app.get(DatabaseService).db, {
      migrationsFolder: resolve(__dirname, '../drizzle'),
    });
    const user = await app.get(UsersService).create({
      username: 'primer.usuario',
      fullName: 'Primer Usuario',
      password,
    });
    client = request(app.getHttpServer());
    cookie = await login(user.username);
    const profile = await client
      .get(`/api/users/${user.id}`)
      .set('Cookie', cookie)
      .expect(200);
    owner = profile.body as UserResponse;
  });

  afterEach(async () => {
    await app?.close();
  });

  it('administra usuarios con permisos iguales y registra cambios sin contraseñas', async () => {
    await client.get('/api/users').expect(401);
    await client.get('/api/audit').expect(401);
    await client
      .patch(`/api/users/${owner.id}/status`)
      .set('Cookie', cookie)
      .send({ isActive: false })
      .expect(409);
    const other = await create<UserResponse>('users', {
      username: '  SEGUNDO.USUARIO ',
      fullName: 'Segundo Usuario',
      password,
    });
    expect(other.username).toBe('segundo.usuario');
    expect(other).not.toHaveProperty('password');
    expect(other).not.toHaveProperty('passwordHash');
    const otherCookie = await login(other.username);
    const page = await client
      .get('/api/users')
      .set('Cookie', otherCookie)
      .query({ search: 'segundo', isActive: true, page: 1, limit: 1 })
      .expect(200);
    expect(page.body).toMatchObject({
      meta: { total: 1 },
      items: [{ id: other.id }],
    });
    await client
      .get('/api/users')
      .set('Cookie', otherCookie)
      .query({ page: 1_000_001 })
      .expect(400);
    await client
      .get('/api/users')
      .set('Cookie', otherCookie)
      .query({ limit: 101 })
      .expect(400);
    await client
      .post('/api/users')
      .set('Cookie', otherCookie)
      .send({
        username: 'tercer.usuario',
        fullName: 'Tercer Usuario',
        password,
        isActive: false,
      })
      .expect(400);
    await client
      .patch(`/api/users/${owner.id}`)
      .set('Cookie', otherCookie)
      .send({ fullName: 'Nombre Actualizado' })
      .expect(200);
    const res = await client
      .get('/api/audit')
      .set('Cookie', otherCookie)
      .query({ action: 'USER_UPDATED', entityId: owner.id })
      .expect(200);
    const audit = res.body as PaginatedResponse<AuditLogResponse>;
    expect(audit.meta.total).toBe(1);
    expect(audit.items[0]).toMatchObject({
      entityId: owner.id,
      userId: other.id,
      newValues: { fullName: 'Nombre Actualizado' },
    });
    await client
      .get(`/api/audit/${audit.items[0].id}`)
      .set('Cookie', cookie)
      .expect(200);

    const newPassword = 'replacement-integration-password';
    await client
      .patch(`/api/users/${other.id}/password`)
      .set('Cookie', cookie)
      .send({ password: newPassword })
      .expect(200);
    await client.get('/api/auth/me').set('Cookie', otherCookie).expect(401);
    const newCookie = await login(other.username, newPassword);
    await client
      .patch(`/api/users/${other.id}/status`)
      .set('Cookie', cookie)
      .send({ isActive: false })
      .expect(200);
    await client.get('/api/auth/me').set('Cookie', newCookie).expect(401);
    await client
      .patch(`/api/users/${other.id}/status`)
      .set('Cookie', cookie)
      .send({ isActive: true })
      .expect(200);
    await client.get('/api/auth/me').set('Cookie', newCookie).expect(401);
    await login(other.username, newPassword);
    const logs = await client
      .get('/api/audit')
      .set('Cookie', cookie)
      .query({ entityId: other.id })
      .expect(200);
    const auditJson = JSON.stringify(logs.body);
    expect(auditJson).not.toContain(newPassword);
    expect(auditJson).not.toContain('passwordHash');
  });

  it('registra y corrige atenciones con integridad de fechas, detalles y auditoría', async () => {
    const period = {
      season: 'winter',
      year: 2026,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    };
    const operation = await create<OperationResponse>('operations', period);
    expect(operation.status).toBe('draft');
    await client
      .post('/api/operations')
      .set('Cookie', cookie)
      .send(period)
      .expect(409);
    await client
      .patch(`/api/operations/${operation.id}/close`)
      .set('Cookie', cookie)
      .expect(409);
    const module = await create<{ id: string }>('attention-modules', {
      name: 'Central',
      municipality: 'Chilpancingo',
    });
    const observer = await create<{ id: string }>('observers', {
      firstName: 'Ana',
      paternalLastName: 'García',
    });
    const concept = await create<{ id: string }>('attention-concepts', {
      code: 'OTHER',
      name: 'Otro',
      displayOrder: 1,
      requiresDescription: true,
    });
    const assignmentData = {
      observerId: observer.id,
      operationId: operation.id,
      moduleId: module.id,
      startDate: '2026-12-05',
    };
    const assignment = await create<ObserverAssignmentResponse>(
      'observer-assignments',
      assignmentData,
    );
    await client
      .post('/api/observer-assignments')
      .set('Cookie', cookie)
      .send({ ...assignmentData, startDate: '2026-12-06' })
      .expect(409);
    const reportData = {
      assignmentId: assignment.id,
      reportDate: '2026-12-10',
    };
    await client
      .post('/api/attention-reports')
      .set('Cookie', cookie)
      .send({ ...reportData, details: [] })
      .expect(409);
    await client
      .patch(`/api/operations/${operation.id}/open`)
      .set('Cookie', cookie)
      .expect(200);
    await client
      .post('/api/attention-reports')
      .set('Cookie', cookie)
      .send({ ...reportData, reportDate: '2026-12-04', details: [] })
      .expect(400);
    await client
      .post('/api/attention-reports')
      .set('Cookie', cookie)
      .send({ ...reportData, details: [null] })
      .expect(400);
    await client
      .post('/api/attention-reports')
      .set('Cookie', cookie)
      .send({
        ...reportData,
        details: [{ conceptId: concept.id, quantity: 1 }],
      })
      .expect(400);
    const first = await create<AttentionReportResponse>('attention-reports', {
      ...reportData,
      details: [
        { conceptId: concept.id, quantity: 3, description: 'Orientación' },
      ],
    });
    const concurrentDuplicates = await Promise.all(
      [1, 2].map(() =>
        client
          .post('/api/attention-reports')
          .set('Cookie', cookie)
          .send({ ...reportData, reportDate: '2026-12-12', details: [] }),
      ),
    );
    expect(concurrentDuplicates.map(({ status }) => status).sort()).toEqual([
      201,
      409,
    ]);
    const duplicateWinner = concurrentDuplicates.find(
      ({ status }) => status === 201,
    );
    await client
      .delete(`/api/attention-reports/${duplicateWinner!.body.id}`)
      .set('Cookie', cookie)
      .expect(204);
    const second = await create<AttentionReportResponse>('attention-reports', {
      ...reportData,
      reportDate: '2026-12-11',
      details: [],
    });
    await client
      .patch(`/api/attention-reports/${first.id}`)
      .set('Cookie', cookie)
      .send({ reportDate: second.reportDate, details: [] })
      .expect(409);
    const unchanged = await client
      .get(`/api/attention-reports/${first.id}`)
      .set('Cookie', cookie)
      .expect(200);
    expect(unchanged.body).toMatchObject({
      reportDate: first.reportDate,
      details: [{ conceptId: concept.id, quantity: 3 }],
    });
    const corrected = await client
      .patch(`/api/attention-reports/${first.id}`)
      .set('Cookie', cookie)
      .send({
        details: [
          { conceptId: concept.id, quantity: 4, description: 'Aclaración' },
        ],
      })
      .expect(200);
    expect(corrected.body).toMatchObject({
      updatedBy: owner.id,
      details: [{ conceptId: concept.id, quantity: 4 }],
    });
    await client
      .patch(`/api/observer-assignments/${assignment.id}`)
      .set('Cookie', cookie)
      .send({ endDate: '2026-12-09' })
      .expect(409);
    await client
      .patch(`/api/operations/${operation.id}`)
      .set('Cookie', cookie)
      .send({ endDate: '2026-12-09' })
      .expect(409);
    await client
      .delete(`/api/attention-reports/${second.id}`)
      .set('Cookie', cookie)
      .expect(204);
    const reports = await client
      .get('/api/attention-reports')
      .set('Cookie', cookie)
      .query({
        operationId: operation.id,
        moduleId: module.id,
        dateFrom: '2026-12-01',
        dateTo: '2026-12-31',
      })
      .expect(200);
    expect(reports.body).toMatchObject({
      meta: { total: 1 },
      items: [{ id: first.id }],
    });
    const logs = await client
      .get('/api/audit')
      .set('Cookie', cookie)
      .query({ action: 'REPORT_DELETED', entityId: second.id })
      .expect(200);
    expect(logs.body).toMatchObject({
      meta: { total: 1 },
      items: [{ oldValues: { id: second.id } }],
    });
    await client
      .patch(`/api/operations/${operation.id}/close`)
      .set('Cookie', cookie)
      .expect(200);
    await client
      .patch(`/api/attention-reports/${first.id}`)
      .set('Cookie', cookie)
      .send({ notes: 'Cierre' })
      .expect(409);
    await client
      .get(`/api/attention-reports/${first.id}`)
      .set('Cookie', cookie)
      .expect(200);
  });
});

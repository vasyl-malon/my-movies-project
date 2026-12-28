import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { API_SECRET, startApi } from '../src/shared/testing/start-api.js';

describe('API secret', () => {
  let api: NestExpressApplication;
  beforeAll(async () => {
    api = await startApi();
  });
  afterAll(() => api.close());

  it.each(['/', '/api/auth/session', '/no-such-address'])(
    'refuses %s without the secret',
    async (path) => {
      const response = await request(api.getHttpServer()).get(path);

      expect(response.status).toBe(403);
      expect(response.body).toEqual({ statusCode: 403, message: 'Forbidden' });
    },
  );

  it.each([
    ['another secret', 'x'.repeat(API_SECRET.length)],
    ['only the start of the secret', API_SECRET.slice(0, -1)],
    ['an empty secret', ''],
  ])('refuses %s', async (_, secret) => {
    const response = await request(api.getHttpServer()).get('/').set('X-Api-Secret', secret);

    expect(response.status).toBe(403);
  });

  it('refuses before it reads the body', async () => {
    const response = await request(api.getHttpServer())
      .post('/api/auth/sign-in')
      .set('Content-Type', 'application/json')
      .send('{ not JSON');

    expect(response.status).toBe(403);
  });

  it('lets a request with the secret through', async () => {
    const response = await request(api.getHttpServer())
      .get('/no-such-address')
      .set('X-Api-Secret', API_SECRET);

    // 404 comes from NestJS: the request got past the check, and nothing lives there.
    expect(response.status).toBe(404);
  });
});

import request from 'supertest';
import { createTestApp } from '../helpers/test-setup';

describe('GET /api/urls/:shortCode/stats', () => {
  const { app, repository } = createTestApp();

  beforeEach(() => {
    repository.clear();
  });

  it('deve retornar 200 com dados corretos', async () => {
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'stats-test' });

    const response = await request(app)
      .get('/api/urls/stats-test/stats');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('originalUrl', 'https://example.com');
    expect(response.body).toHaveProperty('shortCode', 'stats-test');
    expect(response.body).toHaveProperty('clicks', 0);
    expect(response.body).toHaveProperty('lastClickAt');
    expect(response.body).toHaveProperty('expiresAt');
    expect(response.body).toHaveProperty('createdAt');
  });

  it('deve retornar clicks atualizado', async () => {
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'clicks-update' });

    // Acessar a URL 3 vezes
    await request(app).get('/clicks-update').redirects(0);
    await request(app).get('/clicks-update').redirects(0);
    await request(app).get('/clicks-update').redirects(0);

    const response = await request(app)
      .get('/api/urls/clicks-update/stats');

    expect(response.status).toBe(200);
    expect(response.body.clicks).toBe(3);
    expect(response.body.lastClickAt).not.toBeNull();
  });

  it('deve retornar 404 se não existe', async () => {
    const response = await request(app)
      .get('/api/urls/nao-existe/stats');

    expect(response.status).toBe(404);
  });
});

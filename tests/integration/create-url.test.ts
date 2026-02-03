import request from 'supertest';
import { createTestApp } from '../helpers/test-setup';

describe('POST /api/urls', () => {
  const { app, repository } = createTestApp();

  beforeEach(() => {
    repository.clear();
  });

  it('deve retornar 201 com body válido (apenas originalUrl)', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com' });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('shortCode');
    expect(response.body).toHaveProperty('shortUrl');
    expect(response.body).toHaveProperty('createdAt');
  });

  it('deve retornar 201 com alias customizado', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'meu-link' });

    expect(response.status).toBe(201);
    expect(response.body.shortCode).toBe('meu-link');
  });

  it('deve retornar 201 com expiresAt', async () => {
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', expiresAt: futureDate });

    expect(response.status).toBe(201);
    expect(response.body.expiresAt).not.toBeNull();
  });

  it('deve retornar shortUrl completo', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com' });

    expect(response.status).toBe(201);
    expect(response.body.shortUrl).toContain(response.body.shortCode);
  });

  it('deve retornar 400 se originalUrl ausente', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('deve retornar 400 se originalUrl inválida', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'not-a-url' });

    expect(response.status).toBe(400);
  });

  it('deve retornar 400 se alias inválido (< 3 chars)', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'ab' });

    expect(response.status).toBe(400);
  });

  it('deve retornar 400 se alias inválido (> 32 chars)', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'a'.repeat(33) });

    expect(response.status).toBe(400);
  });

  it('deve retornar 400 se alias com caracteres inválidos', async () => {
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'test@invalid' });

    expect(response.status).toBe(400);
  });

  it('deve retornar 400 se expiresAt no passado', async () => {
    const pastDate = new Date(Date.now() - 86400000).toISOString();
    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', expiresAt: pastDate });

    expect(response.status).toBe(400);
  });

  it('deve retornar 409 se alias já existe', async () => {
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'duplicado' });

    const response = await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://other.com', alias: 'duplicado' });

    expect(response.status).toBe(409);
  });
});

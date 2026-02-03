import request from 'supertest';
import { createTestApp } from '../helpers/test-setup';

describe('GET /:shortCode', () => {
  const { app, repository } = createTestApp();

  beforeEach(() => {
    repository.clear();
  });

  it('deve retornar 301 para URL original válida', async () => {
    // Criar URL primeiro
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'redirect-test' });

    const response = await request(app)
      .get('/redirect-test')
      .redirects(0);

    expect(response.status).toBe(301);
  });

  it('deve ter header Location correto', async () => {
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'location-test' });

    const response = await request(app)
      .get('/location-test')
      .redirects(0);

    expect(response.headers.location).toBe('https://example.com');
  });

  it('deve retornar 404 se shortCode não existe', async () => {
    const response = await request(app)
      .get('/nao-existe');

    expect(response.status).toBe(404);
  });

  it('deve retornar 410 se URL expirada', async () => {
    // Criar URL com expiração no passado (manipulando diretamente)
    await repository.create({
      shortCode: 'expirado',
      originalUrl: 'https://example.com',
      expiresAt: new Date(Date.now() - 1000) // 1 segundo atrás
    });

    const response = await request(app)
      .get('/expirado');

    expect(response.status).toBe(410);
  });

  it('deve incrementar clicks após redirecionamento', async () => {
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'click-count' });

    // Acessar a URL
    await request(app).get('/click-count').redirects(0);
    await request(app).get('/click-count').redirects(0);

    // Verificar estatísticas
    const stats = await request(app).get('/api/urls/click-count/stats');
    expect(stats.body.clicks).toBe(2);
  });
});

import request from 'supertest';
import { createTestApp } from '../helpers/test-setup';

describe('Rate Limiting', () => {
  const { app, repository } = createTestApp();

  beforeEach(() => {
    repository.clear();
  });

  it('deve permitir 60 requisições do mesmo IP', async () => {
    // Criar URL para teste
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'rate-test' });

    // Fazer 59 requisições (1 já foi feita acima)
    const promises = [];
    for (let i = 0; i < 59; i++) {
      promises.push(request(app).get('/api/urls/rate-test/stats'));
    }

    const responses = await Promise.all(promises);
    const allSuccessful = responses.every(r => r.status === 200);
    expect(allSuccessful).toBe(true);
  });

  it('deve retornar 429 quando limite excedido', async () => {
    // Criar URL para teste
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'rate-limit' });

    // Fazer 60 requisições para esgotar o limite
    const promises = [];
    for (let i = 0; i < 60; i++) {
      promises.push(request(app).get('/api/urls/rate-limit/stats'));
    }
    await Promise.all(promises);

    // A 61ª requisição deve retornar 429
    const response = await request(app).get('/api/urls/rate-limit/stats');
    expect(response.status).toBe(429);
  });

  it('deve ter header Retry-After presente no 429', async () => {
    // Criar URL para teste
    await request(app)
      .post('/api/urls')
      .send({ originalUrl: 'https://example.com', alias: 'retry-after' });

    // Esgotar limite
    const promises = [];
    for (let i = 0; i < 60; i++) {
      promises.push(request(app).get('/api/urls/retry-after/stats'));
    }
    await Promise.all(promises);

    // Verificar resposta 429
    const response = await request(app).get('/api/urls/retry-after/stats');
    expect(response.status).toBe(429);
    expect(response.headers).toHaveProperty('retry-after');
  });
});

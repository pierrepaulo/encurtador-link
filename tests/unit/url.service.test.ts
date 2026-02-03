import { UrlService } from '../../src/services/url.service';
import { InMemoryUrlRepository } from '../../src/repositories/in-memory-url.repository';
import { ConflictError, NotFoundError } from '../../src/types/url.types';

describe('UrlService', () => {
  let service: UrlService;
  let repository: InMemoryUrlRepository;

  beforeEach(() => {
    repository = new InMemoryUrlRepository();
    service = new UrlService(repository);
  });

  describe('createShortUrl', () => {
    it('deve criar URL com alias customizado', async () => {
      const result = await service.createShortUrl({
        originalUrl: 'https://example.com',
        alias: 'meu-alias'
      });

      expect(result.shortCode).toBe('meu-alias');
      expect(result.shortUrl).toContain('meu-alias');
    });

    it('deve gerar código quando alias ausente', async () => {
      const result = await service.createShortUrl({
        originalUrl: 'https://example.com'
      });

      expect(result.shortCode).toHaveLength(7);
    });

    it('deve salvar expiresAt quando fornecido', async () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString();
      const result = await service.createShortUrl({
        originalUrl: 'https://example.com',
        expiresAt: futureDate
      });

      expect(result.expiresAt).not.toBeNull();
    });

    it('deve lançar erro se alias já existe', async () => {
      await service.createShortUrl({
        originalUrl: 'https://example.com',
        alias: 'duplicado'
      });

      await expect(
        service.createShortUrl({
          originalUrl: 'https://other.com',
          alias: 'duplicado'
        })
      ).rejects.toThrow(ConflictError);
    });
  });

  describe('getUrlByShortCode', () => {
    it('deve retornar URL existente', async () => {
      await service.createShortUrl({
        originalUrl: 'https://example.com',
        alias: 'existe'
      });

      const url = await service.getUrlByShortCode('existe');
      expect(url.originalUrl).toBe('https://example.com');
    });

    it('deve lançar NotFoundError se não existe', async () => {
      await expect(
        service.getUrlByShortCode('nao-existe')
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe('registerClick (via getOriginalUrlForRedirect)', () => {
    it('deve incrementar contador de cliques', async () => {
      await service.createShortUrl({
        originalUrl: 'https://example.com',
        alias: 'click-test'
      });

      await service.getOriginalUrlForRedirect('click-test');
      await service.getOriginalUrlForRedirect('click-test');

      const url = await service.getUrlByShortCode('click-test');
      expect(url.clicks).toBe(2);
    });

    it('deve atualizar lastClickAt', async () => {
      await service.createShortUrl({
        originalUrl: 'https://example.com',
        alias: 'last-click'
      });

      const before = await service.getUrlByShortCode('last-click');
      expect(before.lastClickAt).toBeNull();

      await service.getOriginalUrlForRedirect('last-click');

      const after = await service.getUrlByShortCode('last-click');
      expect(after.lastClickAt).not.toBeNull();
    });
  });

  describe('isExpired', () => {
    it('deve retornar true se URL expirada', () => {
      const expiredUrl = {
        id: 1,
        shortCode: 'test',
        originalUrl: 'https://example.com',
        clicks: 0,
        lastClickAt: null,
        expiresAt: new Date(Date.now() - 1000), // 1 segundo atrás
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(service.isExpired(expiredUrl)).toBe(true);
    });

    it('deve retornar false se URL não expirada', () => {
      const validUrl = {
        id: 1,
        shortCode: 'test',
        originalUrl: 'https://example.com',
        clicks: 0,
        lastClickAt: null,
        expiresAt: new Date(Date.now() + 86400000), // +1 dia
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(service.isExpired(validUrl)).toBe(false);
    });

    it('deve retornar false se expiresAt é null', () => {
      const noExpirationUrl = {
        id: 1,
        shortCode: 'test',
        originalUrl: 'https://example.com',
        clicks: 0,
        lastClickAt: null,
        expiresAt: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(service.isExpired(noExpirationUrl)).toBe(false);
    });
  });
});

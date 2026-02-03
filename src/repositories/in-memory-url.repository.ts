import { UrlEntity } from '../types/url.types';
import { IUrlRepository, CreateUrlData } from './interfaces/url.repository.interface';

export class InMemoryUrlRepository implements IUrlRepository {
  private urls: Map<string, UrlEntity> = new Map();
  private idCounter = 1;

  async create(data: CreateUrlData): Promise<UrlEntity> {
    const now = new Date();
    const url: UrlEntity = {
      id: this.idCounter++,
      shortCode: data.shortCode,
      originalUrl: data.originalUrl,
      clicks: 0,
      lastClickAt: null,
      expiresAt: data.expiresAt || null,
      createdAt: now,
      updatedAt: now
    };

    this.urls.set(data.shortCode, url);
    return url;
  }

  async findByShortCode(shortCode: string): Promise<UrlEntity | null> {
    return this.urls.get(shortCode) || null;
  }

  async incrementClicks(shortCode: string): Promise<UrlEntity> {
    const url = this.urls.get(shortCode);
    if (!url) {
      throw new Error(`URL with shortCode ${shortCode} not found`);
    }

    const now = new Date();
    const updated: UrlEntity = {
      ...url,
      clicks: url.clicks + 1,
      lastClickAt: now,
      updatedAt: now
    };

    this.urls.set(shortCode, updated);
    return updated;
  }

  async existsByShortCode(shortCode: string): Promise<boolean> {
    return this.urls.has(shortCode);
  }

  // Método auxiliar para testes - limpar dados
  clear(): void {
    this.urls.clear();
    this.idCounter = 1;
  }
}

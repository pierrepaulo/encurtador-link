import { UrlEntity } from '../../types/url.types';

export interface CreateUrlData {
  shortCode: string;
  originalUrl: string;
  expiresAt?: Date;
}

export interface IUrlRepository {
  create(data: CreateUrlData): Promise<UrlEntity>;
  findByShortCode(shortCode: string): Promise<UrlEntity | null>;
  incrementClicks(shortCode: string): Promise<UrlEntity>;
  existsByShortCode(shortCode: string): Promise<boolean>;
}

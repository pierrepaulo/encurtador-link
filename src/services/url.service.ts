import { IUrlRepository } from '../repositories/interfaces/url.repository.interface';
import {
  CreateUrlDto,
  CreateUrlResponseDto,
  UrlStatsDto,
  UrlEntity,
  ConflictError,
  NotFoundError,
  GoneError
} from '../types/url.types';
import { generateShortCode } from '../utils/code-generator';
import { validateUrl, validateAlias, validateExpiresAt } from '../utils/validators';
import { formatDateBR } from '../utils/date-formatter';
import { env } from '../config/env';

export class UrlService {
  constructor(private urlRepository: IUrlRepository) {}

  async createShortUrl(dto: CreateUrlDto): Promise<CreateUrlResponseDto> {
    // Validar URL original
    validateUrl(dto.originalUrl);

    // Determinar shortCode
    let shortCode: string;
    if (dto.alias) {
      validateAlias(dto.alias);

      // Verificar se alias já existe
      const exists = await this.urlRepository.existsByShortCode(dto.alias);
      if (exists) {
        throw new ConflictError('Alias already in use');
      }
      shortCode = dto.alias;
    } else {
      // Gerar código único
      shortCode = await this.generateUniqueCode();
    }

    // Validar e converter expiresAt
    let expiresAt: Date | undefined;
    if (dto.expiresAt) {
      expiresAt = validateExpiresAt(dto.expiresAt);
    }

    // Criar URL
    const url = await this.urlRepository.create({
      shortCode,
      originalUrl: dto.originalUrl,
      expiresAt
    });

    return {
      shortCode: url.shortCode,
      shortUrl: `${env.baseUrl}/${url.shortCode}`,
      expiresAt: formatDateBR(url.expiresAt),
      createdAt: formatDateBR(url.createdAt)!
    };
  }

  async getUrlByShortCode(shortCode: string): Promise<UrlEntity> {
    const url = await this.urlRepository.findByShortCode(shortCode);

    if (!url) {
      throw new NotFoundError('URL not found');
    }

    return url;
  }

  async getOriginalUrlForRedirect(shortCode: string): Promise<string> {
    const url = await this.getUrlByShortCode(shortCode);

    // Verificar expiração
    if (this.isExpired(url)) {
      throw new GoneError('URL has expired');
    }

    // Incrementar cliques
    await this.urlRepository.incrementClicks(shortCode);

    return url.originalUrl;
  }

  async getStats(shortCode: string): Promise<UrlStatsDto> {
    const url = await this.getUrlByShortCode(shortCode);

    return {
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      clicks: url.clicks,
      lastClickAt: formatDateBR(url.lastClickAt),
      expiresAt: formatDateBR(url.expiresAt),
      createdAt: formatDateBR(url.createdAt)!
    };
  }

  isExpired(url: UrlEntity): boolean {
    if (!url.expiresAt) {
      return false;
    }
    return url.expiresAt <= new Date();
  }

  private async generateUniqueCode(): Promise<string> {
    const maxAttempts = 10;

    for (let i = 0; i < maxAttempts; i++) {
      const code = generateShortCode();
      const exists = await this.urlRepository.existsByShortCode(code);

      if (!exists) {
        return code;
      }
    }

    throw new Error('Failed to generate unique code after maximum attempts');
  }
}

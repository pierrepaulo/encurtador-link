// DTOs de entrada
export interface CreateUrlDto {
  originalUrl: string;
  alias?: string;
  expiresAt?: string; // ISO-8601
}

// DTOs de saída
export interface CreateUrlResponseDto {
  shortCode: string;
  shortUrl: string;
  expiresAt: string | null;
  createdAt: string;
}

export interface UrlStatsDto {
  originalUrl: string;
  shortCode: string;
  clicks: number;
  lastClickAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

// Entidade do domínio
export interface UrlEntity {
  id: number;
  shortCode: string;
  originalUrl: string;
  clicks: number;
  lastClickAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Erros customizados
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class GoneError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GoneError';
  }
}

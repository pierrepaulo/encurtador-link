import { ValidationError } from '../types/url.types';

const ALIAS_REGEX = /^[A-Za-z0-9_-]+$/;
const MIN_ALIAS_LENGTH = 3;
const MAX_ALIAS_LENGTH = 32;

export function validateUrl(url: string): void {
  if (!url || url.trim() === '') {
    throw new ValidationError('URL is required');
  }

  try {
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new ValidationError('URL must use HTTP or HTTPS protocol');
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }
    throw new ValidationError('Invalid URL format');
  }
}

export function validateAlias(alias: string): void {
  if (alias.length < MIN_ALIAS_LENGTH) {
    throw new ValidationError(`Alias must be at least ${MIN_ALIAS_LENGTH} characters`);
  }

  if (alias.length > MAX_ALIAS_LENGTH) {
    throw new ValidationError(`Alias must be at most ${MAX_ALIAS_LENGTH} characters`);
  }

  if (!ALIAS_REGEX.test(alias)) {
    throw new ValidationError('Alias can only contain letters, numbers, underscores and hyphens');
  }
}

export function validateExpiresAt(expiresAt: string): Date {
  const date = new Date(expiresAt);

  if (isNaN(date.getTime())) {
    throw new ValidationError('Invalid date format. Use ISO-8601 format');
  }

  if (date <= new Date()) {
    throw new ValidationError('Expiration date must be in the future');
  }

  return date;
}

import { validateUrl, validateAlias, validateExpiresAt } from '../../src/utils/validators';
import { ValidationError } from '../../src/types/url.types';

describe('validateUrl', () => {
  it('deve aceitar URL HTTP válida', () => {
    expect(() => validateUrl('http://example.com')).not.toThrow();
  });

  it('deve aceitar URL HTTPS válida', () => {
    expect(() => validateUrl('https://example.com')).not.toThrow();
  });

  it('deve rejeitar URL sem protocolo', () => {
    expect(() => validateUrl('example.com')).toThrow(ValidationError);
  });

  it('deve rejeitar string vazia', () => {
    expect(() => validateUrl('')).toThrow(ValidationError);
    expect(() => validateUrl('')).toThrow('URL is required');
  });

  it('deve rejeitar URL malformada', () => {
    expect(() => validateUrl('not-a-url')).toThrow(ValidationError);
  });

  it('deve rejeitar URL com protocolo inválido', () => {
    expect(() => validateUrl('ftp://example.com')).toThrow(ValidationError);
    expect(() => validateUrl('ftp://example.com')).toThrow('HTTP or HTTPS');
  });
});

describe('validateAlias', () => {
  it('deve aceitar alias de 3 caracteres', () => {
    expect(() => validateAlias('abc')).not.toThrow();
  });

  it('deve aceitar alias de 32 caracteres', () => {
    expect(() => validateAlias('a'.repeat(32))).not.toThrow();
  });

  it('deve aceitar caracteres A-Za-z0-9_-', () => {
    expect(() => validateAlias('Test_Alias-123')).not.toThrow();
  });

  it('deve rejeitar alias com menos de 3 caracteres', () => {
    expect(() => validateAlias('ab')).toThrow(ValidationError);
    expect(() => validateAlias('ab')).toThrow('at least 3 characters');
  });

  it('deve rejeitar alias com mais de 32 caracteres', () => {
    expect(() => validateAlias('a'.repeat(33))).toThrow(ValidationError);
    expect(() => validateAlias('a'.repeat(33))).toThrow('at most 32 characters');
  });

  it('deve rejeitar caracteres especiais (!@#$%)', () => {
    expect(() => validateAlias('test@alias')).toThrow(ValidationError);
    expect(() => validateAlias('test!alias')).toThrow(ValidationError);
    expect(() => validateAlias('test#alias')).toThrow(ValidationError);
  });
});

describe('validateExpiresAt', () => {
  it('deve aceitar data ISO-8601 futura', () => {
    const futureDate = new Date(Date.now() + 86400000).toISOString(); // +1 dia
    const result = validateExpiresAt(futureDate);
    expect(result).toBeInstanceOf(Date);
  });

  it('deve rejeitar data no passado', () => {
    const pastDate = new Date(Date.now() - 86400000).toISOString(); // -1 dia
    expect(() => validateExpiresAt(pastDate)).toThrow(ValidationError);
    expect(() => validateExpiresAt(pastDate)).toThrow('future');
  });

  it('deve rejeitar formato inválido', () => {
    expect(() => validateExpiresAt('not-a-date')).toThrow(ValidationError);
    expect(() => validateExpiresAt('not-a-date')).toThrow('Invalid date format');
  });
});

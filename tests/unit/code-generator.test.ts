import { generateShortCode } from '../../src/utils/code-generator';

describe('generateShortCode', () => {
  it('deve gerar código com exatamente 7 caracteres', () => {
    const code = generateShortCode();
    expect(code).toHaveLength(7);
  });

  it('deve gerar apenas caracteres base62 (A-Za-z0-9)', () => {
    const code = generateShortCode();
    expect(code).toMatch(/^[A-Za-z0-9]+$/);
  });

  it('deve gerar códigos diferentes em chamadas consecutivas', () => {
    const codes = new Set<string>();
    for (let i = 0; i < 100; i++) {
      codes.add(generateShortCode());
    }
    // Com 100 códigos gerados, esperamos pelo menos 95 únicos
    expect(codes.size).toBeGreaterThan(95);
  });
});

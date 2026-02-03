import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'API Encurtador de URLs',
    description: 'API REST para encurtar URLs com estatísticas de cliques',
    version: '1.0.0',
    contact: {
      name: 'API Support'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor de desenvolvimento'
    }
  ],
  paths: {
    '/api/urls': {
      post: {
        tags: ['URLs'],
        summary: 'Criar URL curta',
        description: 'Cria uma nova URL encurtada com alias opcional e data de expiração',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateUrlRequest'
              },
              examples: {
                basic: {
                  summary: 'URL simples',
                  value: {
                    originalUrl: 'https://example.com'
                  }
                },
                withAlias: {
                  summary: 'Com alias customizado',
                  value: {
                    originalUrl: 'https://example.com',
                    alias: 'meu-link'
                  }
                },
                withExpiration: {
                  summary: 'Com expiração',
                  value: {
                    originalUrl: 'https://example.com',
                    alias: 'temp-link',
                    expiresAt: '2025-12-31T23:59:59.000Z'
                  }
                }
              }
            }
          }
        },
        responses: {
          '201': {
            description: 'URL criada com sucesso',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/CreateUrlResponse'
                }
              }
            }
          },
          '400': {
            description: 'Dados inválidos',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                },
                examples: {
                  invalidUrl: {
                    value: { error: 'Invalid URL format' }
                  },
                  invalidAlias: {
                    value: { error: 'Alias must be at least 3 characters' }
                  }
                }
              }
            }
          },
          '409': {
            description: 'Alias já existe',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                },
                example: { error: 'Alias already in use' }
              }
            }
          },
          '429': {
            description: 'Rate limit excedido',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                },
                example: { error: 'Too many requests, please try again later' }
              }
            }
          }
        }
      }
    },
    '/api/urls/{shortCode}/stats': {
      get: {
        tags: ['URLs'],
        summary: 'Obter estatísticas',
        description: 'Retorna estatísticas de uma URL encurtada',
        parameters: [
          {
            name: 'shortCode',
            in: 'path',
            required: true,
            description: 'Código curto da URL',
            schema: {
              type: 'string'
            },
            example: 'AbC1234'
          }
        ],
        responses: {
          '200': {
            description: 'Estatísticas da URL',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/UrlStats'
                }
              }
            }
          },
          '404': {
            description: 'URL não encontrada',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                },
                example: { error: 'URL not found' }
              }
            }
          },
          '429': {
            description: 'Rate limit excedido',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    },
    '/{shortCode}': {
      get: {
        tags: ['Redirect'],
        summary: 'Redirecionar para URL original',
        description: 'Redireciona para a URL original e incrementa o contador de cliques',
        parameters: [
          {
            name: 'shortCode',
            in: 'path',
            required: true,
            description: 'Código curto da URL',
            schema: {
              type: 'string'
            },
            example: 'AbC1234'
          }
        ],
        responses: {
          '301': {
            description: 'Redirecionamento permanente para URL original',
            headers: {
              Location: {
                description: 'URL original',
                schema: {
                  type: 'string'
                }
              }
            }
          },
          '404': {
            description: 'URL não encontrada',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                },
                example: { error: 'URL not found' }
              }
            }
          },
          '410': {
            description: 'URL expirada',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                },
                example: { error: 'URL has expired' }
              }
            }
          },
          '429': {
            description: 'Rate limit excedido',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      CreateUrlRequest: {
        type: 'object',
        required: ['originalUrl'],
        properties: {
          originalUrl: {
            type: 'string',
            format: 'uri',
            description: 'URL original para encurtar',
            example: 'https://example.com/very/long/url'
          },
          alias: {
            type: 'string',
            minLength: 3,
            maxLength: 32,
            pattern: '^[A-Za-z0-9_-]+$',
            description: 'Alias customizado (3-32 caracteres, apenas A-Za-z0-9_-)',
            example: 'meu-link'
          },
          expiresAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data de expiração em formato ISO-8601 UTC',
            example: '2025-12-31T23:59:59.000Z'
          }
        }
      },
      CreateUrlResponse: {
        type: 'object',
        properties: {
          shortCode: {
            type: 'string',
            description: 'Código curto gerado',
            example: 'AbC1234'
          },
          shortUrl: {
            type: 'string',
            format: 'uri',
            description: 'URL encurtada completa',
            example: 'http://localhost:3000/AbC1234'
          },
          expiresAt: {
            type: 'string',
            nullable: true,
            description: 'Data de expiração formatada (horário de Brasília)',
            example: '31/12/2025, 20:59:59'
          },
          createdAt: {
            type: 'string',
            description: 'Data de criação formatada (horário de Brasília)',
            example: '03/02/2026, 12:00:00'
          }
        }
      },
      UrlStats: {
        type: 'object',
        properties: {
          originalUrl: {
            type: 'string',
            format: 'uri',
            description: 'URL original',
            example: 'https://example.com/very/long/url'
          },
          shortCode: {
            type: 'string',
            description: 'Código curto',
            example: 'AbC1234'
          },
          clicks: {
            type: 'integer',
            description: 'Número de cliques',
            example: 42
          },
          lastClickAt: {
            type: 'string',
            nullable: true,
            description: 'Data do último clique (horário de Brasília)',
            example: '03/02/2026, 15:30:00'
          },
          expiresAt: {
            type: 'string',
            nullable: true,
            description: 'Data de expiração (horário de Brasília)',
            example: '31/12/2025, 20:59:59'
          },
          createdAt: {
            type: 'string',
            description: 'Data de criação (horário de Brasília)',
            example: '03/02/2026, 12:00:00'
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'string',
            description: 'Mensagem de erro',
            example: 'Error message'
          }
        }
      }
    }
  },
  tags: [
    {
      name: 'URLs',
      description: 'Operações de criação e estatísticas de URLs'
    },
    {
      name: 'Redirect',
      description: 'Redirecionamento para URL original'
    }
  ]
};

export function setupSwagger(app: Express): void {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API Encurtador - Docs'
  }));
}

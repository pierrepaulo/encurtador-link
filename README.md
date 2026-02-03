# API Encurtador de URLs

API REST para encurtar URLs com estatísticas de cliques, desenvolvida com Node.js, Express, TypeScript e PostgreSQL.

## Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express
- **Banco de dados:** PostgreSQL + Prisma ORM
- **Testes:** Jest + Supertest
- **Documentação:** Swagger UI (OpenAPI 3)

## Funcionalidades

- ✅ Criar URL curta com alias customizado opcional
- ✅ Definir data de expiração para URLs
- ✅ Redirecionamento 301 para URL original
- ✅ Contagem de cliques e último acesso
- ✅ Estatísticas por URL
- ✅ Rate limiting (60 req/min por IP)
- ✅ Documentação interativa com Swagger

## Pré-requisitos

- Node.js 18+
- Docker e Docker Compose (para PostgreSQL)

## Instalação

```bash
# Clonar o repositório
git clone <repo-url>
cd encurtador

# Instalar dependências
npm install

# Copiar variáveis de ambiente
cp .env.example .env

# Subir PostgreSQL com Docker
docker-compose up -d

# Rodar migrations
npm run prisma:migrate

# Gerar cliente Prisma
npm run prisma:generate
```

## Executando

```bash
# Desenvolvimento (com hot reload)
npm run dev

# Produção
npm run build
npm start
```

O servidor estará disponível em `http://localhost:3000`

## Documentação da API

Acesse `http://localhost:3000/docs` para a documentação interativa (Swagger UI).

### Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/urls` | Criar URL curta |
| GET | `/api/urls/:shortCode/stats` | Obter estatísticas |
| GET | `/:shortCode` | Redirecionar para URL original |
| GET | `/health` | Health check |
| GET | `/docs` | Documentação Swagger |

### Exemplos

**Criar URL curta:**
```bash
curl -X POST http://localhost:3000/api/urls \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://example.com"}'
```

**Criar com alias customizado:**
```bash
curl -X POST http://localhost:3000/api/urls \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://example.com", "alias": "meu-link"}'
```

**Criar com expiração:**
```bash
curl -X POST http://localhost:3000/api/urls \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://example.com", "expiresAt": "2025-12-31T23:59:59Z"}'
```

**Obter estatísticas:**
```bash
curl http://localhost:3000/api/urls/meu-link/stats
```

## Testes

```bash
# Rodar todos os testes
npm test

# Rodar com cobertura
npm run test:coverage

# Rodar em modo watch
npm run test:watch
```

### Cobertura

O projeto mantém cobertura mínima de 80% em todas as métricas:
- Statements: 94%+
- Branches: 80%+
- Functions: 91%+
- Lines: 95%+

## Estrutura do Projeto

```
src/
├── config/          # Configurações (env, database, swagger)
├── controllers/     # Handlers HTTP
├── middlewares/     # Error handler, rate limiter
├── repositories/    # Acesso a dados (Prisma, InMemory)
├── routes/          # Definição de rotas
├── services/        # Lógica de negócio
├── types/           # DTOs e interfaces
├── utils/           # Funções utilitárias
├── app.ts           # Configuração do Express
└── server.ts        # Entry point

tests/
├── helpers/         # Setup de testes
├── unit/            # Testes unitários
└── integration/     # Testes de integração
```

## Arquitetura

O projeto segue uma arquitetura em camadas com injeção de dependência:

```
Controller → Service → Repository → Database
                ↓
            Validators
```

- **Repository Pattern:** Interface `IUrlRepository` permite trocar implementação (Prisma para produção, InMemory para testes)
- **Dependency Injection:** `createApp()` recebe o repositório como parâmetro
- **Error Handling:** Erros customizados (`ValidationError`, `NotFoundError`, etc.) mapeados para HTTP status codes

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento |
| `npm run build` | Compila TypeScript |
| `npm start` | Inicia servidor de produção |
| `npm test` | Roda testes |
| `npm run test:coverage` | Roda testes com cobertura |
| `npm run prisma:migrate` | Roda migrations |
| `npm run prisma:generate` | Gera cliente Prisma |

## Variáveis de Ambiente

| Variável | Descrição | Default |
|----------|-----------|---------|
| `NODE_ENV` | Ambiente | `development` |
| `PORT` | Porta do servidor | `3000` |
| `DATABASE_URL` | URL de conexão PostgreSQL | - |
| `BASE_URL` | URL base para links curtos | `http://localhost:3000` |

## Licença

MIT

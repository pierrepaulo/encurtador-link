import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { IUrlRepository } from './repositories/interfaces/url.repository.interface';
import { UrlService } from './services/url.service';
import { UrlController } from './controllers/url.controller';
import { createUrlRoutes } from './routes/url.routes';
import { createRedirectRoutes } from './routes/redirect.routes';
import { errorHandler } from './middlewares/error-handler';
import { rateLimiter } from './middlewares/rate-limiter';
import { setupSwagger } from './config/swagger';

export function createApp(repository: IUrlRepository): Application {
  const app = express();

  // Middlewares globais
  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(rateLimiter);

  // Injeção de dependências
  const urlService = new UrlService(repository);
  const urlController = new UrlController(urlService);

  // Swagger docs (antes das rotas genéricas)
  setupSwagger(app);

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Rotas
  app.use('/api/urls', createUrlRoutes(urlController));

  // Redirect (deve ser a última rota, pois /:shortCode captura tudo)
  app.use('/', createRedirectRoutes(urlController));

  // Error handler (deve ser o último middleware)
  app.use(errorHandler);

  return app;
}

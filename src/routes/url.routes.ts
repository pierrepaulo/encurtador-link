import { Router } from 'express';
import { UrlController } from '../controllers/url.controller';

export function createUrlRoutes(controller: UrlController): Router {
  const router = Router();

  // POST /api/urls - Criar URL curta
  router.post('/', controller.createUrl);

  // GET /api/urls/:shortCode/stats - Estatísticas
  router.get('/:shortCode/stats', controller.getStats);

  return router;
}

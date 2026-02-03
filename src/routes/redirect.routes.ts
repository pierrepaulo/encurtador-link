import { Router } from 'express';
import { UrlController } from '../controllers/url.controller';

export function createRedirectRoutes(controller: UrlController): Router {
  const router = Router();

  // GET /:shortCode - Redirecionar para URL original
  router.get('/:shortCode', controller.redirect);

  return router;
}

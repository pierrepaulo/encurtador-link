import { Request, Response, NextFunction } from 'express';
import { ValidationError, NotFoundError, ConflictError, GoneError } from '../types/url.types';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }

  if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }

  if (err instanceof ConflictError) {
    res.status(409).json({ error: err.message });
    return;
  }

  if (err instanceof GoneError) {
    res.status(410).json({ error: err.message });
    return;
  }

  // Erro interno não tratado
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
}

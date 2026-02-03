import { Request, Response, NextFunction } from 'express';
import { UrlService } from '../services/url.service';
import { CreateUrlDto } from '../types/url.types';

export class UrlController {
  constructor(private urlService: UrlService) {}

  createUrl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: CreateUrlDto = {
        originalUrl: req.body.originalUrl,
        alias: req.body.alias,
        expiresAt: req.body.expiresAt
      };

      const result = await this.urlService.createShortUrl(dto);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  redirect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { shortCode } = req.params;
      const originalUrl = await this.urlService.getOriginalUrlForRedirect(shortCode);
      res.redirect(301, originalUrl);
    } catch (error) {
      next(error);
    }
  };

  getStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { shortCode } = req.params;
      const stats = await this.urlService.getStats(shortCode);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  };
}

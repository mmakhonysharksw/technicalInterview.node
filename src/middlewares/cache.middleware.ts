import { Request, Response, NextFunction } from 'express';
import { container } from 'tsyringe';
import { CacheService } from '../cache/cache.service.js';

export const createCacheMiddleware = (
  keyGenerator: (req: Request) => string,
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const cacheService = container.resolve(CacheService);
    const cacheKey = keyGenerator(req);

    // Check if data exists in cache
    const cachedData = cacheService.get(cacheKey);
    if (cachedData) {
      res.set('X-Cache', 'HIT');
      return res.json(cachedData);
    }

    res.set('X-Cache', 'MISS');
    next();
  };
};

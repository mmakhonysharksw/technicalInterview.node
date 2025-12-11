import { createCacheMiddleware } from './cache.middleware.js';
import {
  generateStationByIdKey,
  generateNearbyStationsKey,
} from '../cache/cacheKeyGenerator.js';

export const cacheNearby = createCacheMiddleware((req) => {
  const { lat, lng, radius, limit, offset } = req.query;
  return generateNearbyStationsKey(
    Number(lat),
    Number(lng),
    Number(radius),
    limit ? Number(limit) : undefined,
    offset ? Number(offset) : undefined,
  );
});

export const cacheById = createCacheMiddleware((req) => {
  return generateStationByIdKey(req.params.id);
});

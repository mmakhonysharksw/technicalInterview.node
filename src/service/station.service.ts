import { injectable, inject } from 'tsyringe';
import { StationsRepository } from '../repository/stations.repository.js';
import { CacheService } from '../cache/cache.service.js';
import {
  generateStationByIdKey,
  generateNearbyStationsKey,
} from '../cache/cacheKeyGenerator.js';
import config from '../config/config.js';
import { StationWithoutId } from '../validation/station-response.schema.js';
import type { GetNearbyRequestValidation } from '../validation/station.schema.js';
import { logger } from '../utils/logger.js';

export type NearbyStationsQuery = GetNearbyRequestValidation['query'];

@injectable()
export class StationService {
  private stationRepository: StationsRepository;
  private cacheService: CacheService;

  constructor(
    @inject(StationsRepository) stationRepository: StationsRepository,
    @inject(CacheService) cacheService: CacheService,
  ) {
    this.stationRepository = stationRepository;
    this.cacheService = cacheService;
  }

  public async getAllStations({
    limit,
    offset,
  }: {
    limit?: number;
    offset?: number;
  }): Promise<StationWithoutId[]> {
    logger.debug(
      { msg: 'Service: Getting all stations', limit, offset },
    );
    return this.stationRepository.getAllStations({ limit, offset });
  }

  public async getStationById(id: string): Promise<StationWithoutId | null> {
    const cacheKey = generateStationByIdKey(id);
    const result = await this.stationRepository.getStationById(id);

    // Cache the result if found
    if (result) {
      this.cacheService.set(cacheKey, result, config.cache.ttl);
    }

    return result;
  }

  public async getNearbyStations(
    query: NearbyStationsQuery,
  ): Promise<StationWithoutId[]> {
    const { lat, lng, radius, limit, offset } = query;
    const cacheKey = generateNearbyStationsKey(
      Number(lat),
      Number(lng),
      Number(radius),
      limit,
      offset,
    );

    logger.debug(
      {
        msg: 'Service: Getting nearby stations',
        lat,
        lng,
        radius,
        limit,
        offset,
      },
    );
    const stations = await this.stationRepository.getAllStations({
      limit,
      offset,
    });
    
    const results = stations.filter((s: StationWithoutId) => {
      const distanceBetween = this.getDistanceBetween(
        Number(lat),
        Number(lng),
        s.lat,
        s.lon,
      );
      return distanceBetween <= Number(radius);
    });

    // Cache the results
    this.cacheService.set(cacheKey, results, config.cache.ttl);

    return results;
  }

  // Haversine formula to calculate distance between two coordinates
  private getDistanceBetween(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) {
    const R = 6371; // Earth radius in kilometers
    const toRad = (value: number) => (value * Math.PI) / 180;

    const diffLat = toRad(lat2 - lat1);
    const diffLon = toRad(lon2 - lon1);
    const a =
      Math.sin(diffLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(diffLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }
}

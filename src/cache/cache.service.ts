import { singleton } from 'tsyringe';
import NodeCache from 'node-cache';
import config from '../config/config.js';

@singleton()
export class CacheService {
  private cache: NodeCache;

  constructor() {
    // Use TTL from config, default to 300 if not set
    const stdTTL = config.cache?.ttl || 300;
    this.cache = new NodeCache({ stdTTL });
  }

  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  set<T>(key: string, value: T, ttl?: number): boolean {
    if (ttl !== undefined) {
      return this.cache.set<T>(key, value, ttl);
    }
    return this.cache.set<T>(key, value);
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  del(key: string): number {
    return this.cache.del(key);
  }

  flush(): void {
    this.cache.flushAll();
  }
}

// server/services/cacheService.js

/**
 * CacheService: A Redis-compatible in-memory store.
 * Provides O(1) lookups and automatic TTL expiration.
 */
class CacheService {
  constructor() {
    this.store = new Map();
    this.timeouts = new Map();
    console.log('NEMESIS-X Cache Service (Redis Simulation) Initialized.');
  }

  /**
   * Store a value with an optional TTL.
   */
  set(key, value, ttlSeconds = 3600) {
    this.del(key); // Ensure clean state
    
    this.store.set(key, JSON.stringify(value));
    
    if (ttlSeconds > 0) {
      const timeout = setTimeout(() => {
        this.del(key);
        // console.log(`Cache Expired: ${key}`);
      }, ttlSeconds * 1000);
      this.timeouts.set(key, timeout);
    }
    return true;
  }

  /**
   * Retrieve a value from the cache.
   */
  get(key) {
    const value = this.store.get(key);
    return value ? JSON.parse(value) : null;
  }

  /**
   * Manually delete a key (Invalidation).
   */
  del(key) {
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
      this.timeouts.delete(key);
    }
    return this.store.delete(key);
  }

  /**
   * Clear everything (Emergency Flush).
   */
  flush() {
    this.timeouts.forEach(t => clearTimeout(t));
    this.timeouts.clear();
    this.store.clear();
  }
}

// Export as a singleton
module.exports = new CacheService();

import Redis from 'ioredis';

/**
 * Redis client singleton for caching
 */

let redisClient: Redis | null = null;

function getRedisClient(): Redis {
    if (redisClient) {
        return redisClient;
    }

    const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

    redisClient = new Redis(REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
            const delay = Math.min(times * 50, 2000);
            return delay;
        },
        reconnectOnError(err) {
            const targetErrors = ['READONLY', 'ECONNREFUSED'];
            if (targetErrors.some(e => err.message.includes(e))) {
                return true;
            }
            return false;
        },
    });

    redisClient.on('connect', () => {
        console.log('✅ Redis connected successfully');
    });

    redisClient.on('error', (error) => {
        console.error('❌ Redis connection error:', error);
    });

    return redisClient;
}

/**
 * Cache utilities with TTL
 */

export const cache = {
    /**
     * Get value from cache
     */
    async get<T>(key: string): Promise<T | null> {
        try {
            const client = getRedisClient();
            const data = await client.get(key);

            if (!data) return null;

            return JSON.parse(data) as T;
        } catch (error) {
            console.error('Redis GET error:', error);
            return null;
        }
    },

    /**
     * Set value in cache with TTL (in seconds)
     */
    async set(key: string, value: any, ttl: number = 900): Promise<void> {
        try {
            const client = getRedisClient();
            await client.setex(key, ttl, JSON.stringify(value));
        } catch (error) {
            console.error('Redis SET error:', error);
        }
    },

    /**
     * Delete key from cache
     */
    async del(key: string): Promise<void> {
        try {
            const client = getRedisClient();
            await client.del(key);
        } catch (error) {
            console.error('Redis DEL error:', error);
        }
    },

    /**
     * Delete multiple keys matching pattern
     */
    async delPattern(pattern: string): Promise<void> {
        try {
            const client = getRedisClient();
            const keys = await client.keys(pattern);

            if (keys.length > 0) {
                await client.del(...keys);
                console.log(`🗑️ Deleted ${keys.length} cache keys matching: ${pattern}`);
            }
        } catch (error) {
            console.error('Redis DEL PATTERN error:', error);
        }
    },

    /**
     * Check if key exists
     */
    async exists(key: string): Promise<boolean> {
        try {
            const client = getRedisClient();
            const result = await client.exists(key);
            return result === 1;
        } catch (error) {
            console.error('Redis EXISTS error:', error);
            return false;
        }
    },

    /**
     * Get TTL for a key
     */
    async ttl(key: string): Promise<number> {
        try {
            const client = getRedisClient();
            return await client.ttl(key);
        } catch (error) {
            console.error('Redis TTL error:', error);
            return -1;
        }
    },
};

/**
 * Cache key builders
 */
export const cacheKeys = {
    trending: (regionCode: string, categoryId?: string) =>
        `trending:${regionCode}${categoryId ? `:${categoryId}` : ''}`,

    video: (videoId: string) =>
        `video:${videoId}`,

    velocity: (regionCode: string) =>
        `velocity:${regionCode}`,

    snapshot: (date: string, regionCode: string) =>
        `snapshot:${date}:${regionCode}`,

    article: (slug: string) =>
        `article:${slug}`,
};

/**
 * Cache TTL presets (in seconds)
 */
export const cacheTTL = {
    trending: 900,        // 15 minutes
    video: 3600,          // 1 hour
    velocity: 300,        // 5 minutes
    snapshot: 86400,      // 24 hours
    article: 1800,        // 30 minutes
};

export default getRedisClient;

import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: Number(process.env.REDIS_DB) || 0,
});

redis.on('connect', () => {
  console.log('Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('Redis connection error:', err);
});

export const get = async (key: string): Promise<string | null> => {
  return redis.get(key);
};

export const set = async (
  key: string,
  value: string | number,
  seconds?: number
): Promise<string | null> => {
  if (seconds) {
    return redis.set(key, value, 'EX', seconds);
  }
  return redis.set(key, value);
};

export const del = async (key: string): Promise<number> => {
  return redis.del(key);
};

export const exists = async (key: string): Promise<number> => {
  return redis.exists(key);
};

export { redis };
export default redis;

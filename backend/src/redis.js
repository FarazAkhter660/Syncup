import { createClient } from 'redis';
import { config } from './config.js';

export const FEED_CACHE_KEY = 'feed:all';

let client;

export async function connectRedis() {
  client = createClient({ url: config.redisUrl });
  client.on('error', (err) => console.error('Redis error:', err.message));
  await client.connect();
  console.log('Redis connected');
  return client;
}

export function getRedis() {
  if (!client) throw new Error('Redis not initialized');
  return client;
}

export async function getCachedFeed() {
  const raw = await getRedis().get(FEED_CACHE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function setCachedFeed(feeds, ttlSeconds = config.feedCacheTtl) {
  await getRedis().setEx(FEED_CACHE_KEY, ttlSeconds, JSON.stringify(feeds));
}

export async function invalidateFeedCache() {
  await getRedis().del(FEED_CACHE_KEY);
}

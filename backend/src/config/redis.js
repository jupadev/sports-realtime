import { createClient } from 'redis';
import { config } from 'dotenv';

config();

const redisUrl = process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`;

const redis = createClient({
  url: redisUrl,
  password: process.env.REDIS_PASSWORD || undefined,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error('❌ Redis: Too many reconnection attempts, giving up');
        return new Error('Too many reconnection attempts');
      }
      const delay = Math.min(retries * 100, 3000);
      console.log(`⚠️  Redis: Reconnecting in ${delay}ms (attempt ${retries})...`);
      return delay;
    }
  }
});

redis.on('error', (err) => {
  console.error('❌ Redis Error:', err);
});

redis.on('connect', () => {
  console.log('🔄 Redis: Connecting...');
});

redis.on('ready', () => {
  console.log('✅ Redis: Connected and ready');
});

redis.on('reconnecting', () => {
  console.log('🔄 Redis: Reconnecting...');
});

redis.on('end', () => {
  console.log('⚠️  Redis: Connection closed');
});

// Connect to Redis
await redis.connect();

export default redis;

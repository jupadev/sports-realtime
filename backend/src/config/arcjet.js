import arcjet, { shield, tokenBucket, detectBot } from "@arcjet/node";
import { config } from 'dotenv';

config();

if (!process.env.ARCJET_KEY) {
  console.warn('⚠️  Warning: ARCJET_KEY not found in environment variables. Security features will be disabled.');
}

// Initialize Arcjet with your API key
const aj = arcjet({
  key: process.env.ARCJET_KEY || 'test-key',
  characteristics: ["ip.src"], // Track by IP address
  rules: [
    // Shield: DDoS protection and suspicious activity detection
    shield({
      mode: process.env.NODE_ENV === 'production' ? "LIVE" : "DRY_RUN"
    }),

    // Bot detection for public endpoints
    detectBot({
      mode: process.env.NODE_ENV === 'production' ? "LIVE" : "DRY_RUN",
      allow: ["CATEGORY:SEARCH_ENGINE"] // Allow search engine crawlers
    })
  ]
});

// Rate limiting for admin endpoints (stricter limits)
export const adminRateLimit = arcjet({
  key: process.env.ARCJET_KEY || 'test-key',
  characteristics: ["ip.src"],
  rules: [
    tokenBucket({
      mode: process.env.NODE_ENV === 'production' ? "LIVE" : "DRY_RUN",
      refillRate: 10, // 10 tokens per interval
      interval: "1m", // 1 minute
      capacity: 20 // Max 20 requests per minute
    })
  ]
});

// Rate limiting for public API endpoints (more permissive)
export const publicRateLimit = arcjet({
  key: process.env.ARCJET_KEY || 'test-key',
  characteristics: ["ip.src"],
  rules: [
    tokenBucket({
      mode: process.env.NODE_ENV === 'production' ? "LIVE" : "DRY_RUN",
      refillRate: 100, // 100 tokens per interval
      interval: "1m",
      capacity: 150 // Max 150 requests per minute
    })
  ]
});

console.log('✅ Arcjet security initialized');

export default aj;

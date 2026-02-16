import { z } from 'zod';

export const createCommentarySchema = z.object({
  matchId: z.string().uuid(),
  text: z.string().min(1).max(500),
  eventType: z.enum(['wicket', 'goal', 'boundary', 'six', 'four', 'out', 'penalty', 'corner', 'general']),
  over: z.string().max(20).nullish(),  // Allow null, undefined, or string
  runs: z.number().int().min(0).max(10).nullish(),  // Allow null, undefined, or number
  isHighlight: z.boolean().default(false)
});

export const getCommentarySchema = z.object({
  matchId: z.string().uuid(),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0)
});

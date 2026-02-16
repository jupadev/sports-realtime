import { z } from 'zod';

// Client → Server message schemas
export const subscribeSchema = z.object({
  type: z.literal('subscribe'),
  matchId: z.string().uuid()
});

export const unsubscribeSchema = z.object({
  type: z.literal('unsubscribe'),
  matchId: z.string().uuid()
});

export const pingSchema = z.object({
  type: z.literal('ping')
});

// Union of all valid client messages
export const clientMessageSchema = z.discriminatedUnion('type', [
  subscribeSchema,
  unsubscribeSchema,
  pingSchema
]);

// Server → Client message schemas
export const scoreUpdateSchema = z.object({
  type: z.literal('score:update'),
  matchId: z.string().uuid(),
  data: z.object({
    id: z.string().uuid(),
    homeScore: z.number().int().min(0),
    awayScore: z.number().int().min(0),
    currentOver: z.string().nullish(),  // Allow null, undefined, or string
    status: z.enum(['scheduled', 'live', 'finished']),
    updatedAt: z.string()  // Accept any string format from database
  })
});

export const commentarySchema = z.object({
  type: z.literal('commentary:new'),
  matchId: z.string().uuid(),
  data: z.object({
    id: z.string().uuid(),
    text: z.string(),
    event_type: z.string(),  // snake_case to match DB and frontend
    over: z.string().nullish(),  // Allow null, undefined, or string
    runs: z.number().int().nullish(),  // Allow null, undefined, or number
    is_highlight: z.boolean(),  // snake_case to match DB and frontend
    timestamp: z.string()  // Accept any string format from database
  })
});

export const matchStatusSchema = z.object({
  type: z.literal('match:status'),
  matchId: z.string().uuid(),
  status: z.enum(['scheduled', 'live', 'finished']),
  data: z.object({}).passthrough()
});

export const errorSchema = z.object({
  type: z.literal('error'),
  message: z.string(),
  code: z.string().optional()
});

export const pongSchema = z.object({
  type: z.literal('pong'),
  timestamp: z.number()
});

export const connectedSchema = z.object({
  type: z.literal('connected'),
  clientId: z.string().uuid(),
  timestamp: z.number()
});

export const matchInitialSchema = z.object({
  type: z.literal('match:initial'),
  matchId: z.string().uuid(),
  data: z.object({
    match: z.object({}).passthrough(),
    commentary: z.array(z.object({}).passthrough())
  })
});

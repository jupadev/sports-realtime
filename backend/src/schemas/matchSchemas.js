import { z } from 'zod';

export const createMatchSchema = z.object({
  homeTeam: z.string().min(1).max(255),
  awayTeam: z.string().min(1).max(255),
  sport: z.enum(['cricket', 'football', 'basketball', 'tennis']),
  venue: z.string().max(255).nullish(),
  startTime: z.string().datetime()
});

export const updateScoreSchema = z.object({
  homeScore: z.number().int().min(0),
  awayScore: z.number().int().min(0),
  currentOver: z.string().max(20).nullish(),
  status: z.enum(['scheduled', 'live', 'finished']).optional()
});

export const updateStatusSchema = z.object({
  status: z.enum(['scheduled', 'live', 'finished'])
});

export const matchIdSchema = z.object({
  id: z.string().uuid()
});

export const updateScoreRequestSchema = z.object({
  matchId: z.string().uuid(),
  homeScore: z.number().int().min(0),
  awayScore: z.number().int().min(0),
  currentOver: z.string().max(20).nullish(),
  status: z.enum(['scheduled', 'live', 'finished']).optional()
});

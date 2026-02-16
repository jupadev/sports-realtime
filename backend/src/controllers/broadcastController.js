import broadcastService from '../services/broadcastService.js';
import { updateScoreRequestSchema, updateStatusSchema } from '../schemas/matchSchemas.js';
import { createCommentarySchema } from '../schemas/commentarySchemas.js';
import { z } from 'zod';
import logger from '../utils/logger.js';

class BroadcastController {
  /**
   * Update match score and broadcast to all subscribed clients
   */
  async updateScore(req, res) {
    try {
      // Validate request body with Zod
      const validated = updateScoreRequestSchema.parse(req.body);

      // Broadcast score update
      const match = await broadcastService.broadcastScoreUpdate(validated.matchId, {
        homeScore: validated.homeScore,
        awayScore: validated.awayScore,
        currentOver: validated.currentOver,
        status: validated.status
      });

      res.json({
        success: true,
        message: 'Score updated and broadcast to all clients',
        data: match
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }

      logger.error('Update score error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Add commentary and broadcast to all subscribed clients
   */
  async addCommentary(req, res) {
    try {
      // Validate request body with Zod
      const validated = createCommentarySchema.parse(req.body);

      // Broadcast commentary
      const commentary = await broadcastService.broadcastCommentary(validated.matchId, {
        text: validated.text,
        eventType: validated.eventType,
        over: validated.over,
        runs: validated.runs,
        isHighlight: validated.isHighlight
      });

      res.json({
        success: true,
        message: 'Commentary added and broadcast to all clients',
        data: commentary
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }

      logger.error('Add commentary error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Update match status and broadcast to all subscribed clients
   */
  async updateMatchStatus(req, res) {
    try {
      const { matchId } = req.params;

      // Validate request body with Zod
      const validated = updateStatusSchema.parse(req.body);

      // Broadcast status change
      const match = await broadcastService.broadcastStatusChange(matchId, validated.status);

      res.json({
        success: true,
        message: 'Match status updated and broadcast to all clients',
        data: match
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }

      logger.error('Update match status error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }
}

export default new BroadcastController();

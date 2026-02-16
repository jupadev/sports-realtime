import matchService from '../services/matchService.js';
import commentaryService from '../services/commentaryService.js';
import { createMatchSchema } from '../schemas/matchSchemas.js';
import { z } from 'zod';
import logger from '../utils/logger.js';

class MatchController {
  /**
   * Get all matches with optional filters
   */
  async getAllMatches(req, res) {
    try {
      const { status, sport } = req.query;

      const matches = await matchService.getAllMatches({
        status,
        sport
      });

      res.json({
        success: true,
        count: matches.length,
        data: matches
      });
    } catch (error) {
      logger.error('Get all matches error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Get a single match by ID
   */
  async getMatchById(req, res) {
    try {
      const { id } = req.params;

      const match = await matchService.getMatchById(id);

      if (!match) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Match not found'
        });
      }

      res.json({
        success: true,
        data: match
      });
    } catch (error) {
      logger.error('Get match by ID error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Get match with commentary
   */
  async getMatchWithCommentary(req, res) {
    try {
      const { id } = req.params;
      const limit = parseInt(req.query.limit) || 20;
      const offset = parseInt(req.query.offset) || 0;

      const match = await matchService.getMatchById(id);

      if (!match) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Match not found'
        });
      }

      const commentary = await commentaryService.getCommentaryByMatch(id, { limit, offset });

      res.json({
        success: true,
        data: {
          match,
          commentary
        }
      });
    } catch (error) {
      logger.error('Get match with commentary error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Create a new match (admin only)
   */
  async createMatch(req, res) {
    try {
      // Validate request body with Zod
      const validated = createMatchSchema.parse(req.body);

      const match = await matchService.createMatch(validated);

      res.status(201).json({
        success: true,
        message: 'Match created successfully',
        data: match
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }

      logger.error('Create match error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Get live matches
   */
  async getLiveMatches(req, res) {
    try {
      const matches = await matchService.getLiveMatches();

      res.json({
        success: true,
        count: matches.length,
        data: matches
      });
    } catch (error) {
      logger.error('Get live matches error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  /**
   * Get upcoming matches
   */
  async getUpcomingMatches(req, res) {
    try {
      const matches = await matchService.getUpcomingMatches();

      res.json({
        success: true,
        count: matches.length,
        data: matches
      });
    } catch (error) {
      logger.error('Get upcoming matches error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }
}

export default new MatchController();

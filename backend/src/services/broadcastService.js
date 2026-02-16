import redis from '../config/redis.js';
import supabase from '../config/supabase.js';
import { broadcastToRoom } from '../config/websocket.js';
import { scoreUpdateSchema, commentarySchema, matchStatusSchema } from '../schemas/wsMessageSchemas.js';
import logger from '../utils/logger.js';

class BroadcastService {
  constructor() {
    this.redis = redis;
  }

  /**
   * Broadcast score update to all clients watching a match
   * Called when admin updates score or automated API ingests new data
   */
  async broadcastScoreUpdate(matchId, scoreData) {
    try {
      // Update database
      const { data: match, error } = await supabase
        .from('matches')
        .update({
          home_score: scoreData.homeScore,
          away_score: scoreData.awayScore,
          current_over: scoreData.currentOver,
          status: scoreData.status || 'live',
          updated_at: new Date().toISOString()
        })
        .eq('id', matchId)
        .select()
        .single();

      if (error) {
        logger.error('Database update failed:', error);
        throw error;
      }

      // Construct validated payload
      const payload = {
        type: 'score:update',
        matchId,
        data: {
          id: match.id,
          homeScore: match.home_score,
          awayScore: match.away_score,
          currentOver: match.current_over,
          status: match.status,
          updatedAt: match.updated_at
        }
      };

      // Validate payload with Zod
      const validatedPayload = scoreUpdateSchema.parse(payload);

      // Publish to Redis for cross-server broadcasting
      // The Redis subscriber will call broadcastToRoom for all servers (including this one)
      await this.redis.publish('broadcast:room', JSON.stringify({
        type: 'broadcast:room',
        room: `match:${matchId}`,
        data: validatedPayload
      }));

      logger.success(`Score update broadcast for match ${matchId}`);
      return match;
    } catch (error) {
      logger.error('Broadcast score update failed:', error);
      throw error;
    }
  }

  /**
   * Broadcast ball-by-ball commentary
   * High frequency - called on every ball in cricket
   */
  async broadcastCommentary(matchId, commentaryData) {
    try {
      // Save to database
      const { data: commentary, error } = await supabase
        .from('commentary')
        .insert({
          match_id: matchId,
          text: commentaryData.text,
          event_type: commentaryData.eventType,
          over: commentaryData.over,
          runs: commentaryData.runs,
          is_highlight: commentaryData.isHighlight
        })
        .select()
        .single();

      if (error) {
        logger.error('Commentary insert failed:', error);
        throw error;
      }

      // Construct validated payload
      const payload = {
        type: 'commentary:new',
        matchId,
        data: {
          id: commentary.id,
          text: commentary.text,
          event_type: commentary.event_type,    // snake_case (matches DB and frontend)
          over: commentary.over,
          runs: commentary.runs,
          is_highlight: commentary.is_highlight, // snake_case (matches DB and frontend)
          timestamp: commentary.timestamp || new Date().toISOString()
        }
      };

      // Validate payload
      const validatedPayload = commentarySchema.parse(payload);

      // Publish to Redis for cross-server broadcasting
      // The Redis subscriber will call broadcastToRoom for all servers (including this one)
      await this.redis.publish('broadcast:room', JSON.stringify({
        type: 'broadcast:room',
        room: `match:${matchId}`,
        data: validatedPayload
      }));

      logger.success(`Commentary broadcast for match ${matchId}`);
      return commentary;
    } catch (error) {
      logger.error('Broadcast commentary failed:', error);
      throw error;
    }
  }

  /**
   * Broadcast match status change (started, finished, etc.)
   */
  async broadcastStatusChange(matchId, newStatus) {
    try {
      const { data: match, error } = await supabase
        .from('matches')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', matchId)
        .select()
        .single();

      if (error) {
        logger.error('Status update failed:', error);
        throw error;
      }

      const payload = {
        type: 'match:status',
        matchId,
        status: newStatus,
        data: match
      };

      // Validate payload
      const validatedPayload = matchStatusSchema.parse(payload);

      // Publish to Redis
      // The Redis subscriber will call broadcastToRoom for all servers (including this one)
      await this.redis.publish('broadcast:room', JSON.stringify({
        type: 'broadcast:room',
        room: `match:${matchId}`,
        data: validatedPayload
      }));

      logger.success(`Status change broadcast for match ${matchId}: ${newStatus}`);
      return match;
    } catch (error) {
      logger.error('Broadcast status change failed:', error);
      throw error;
    }
  }

  /**
   * Broadcast to all connected clients (global announcement)
   */
  async broadcastGlobal(message) {
    try {
      await this.redis.publish('broadcast:all', JSON.stringify({
        type: 'broadcast:all',
        data: message
      }));

      logger.success('Global broadcast sent');
    } catch (error) {
      logger.error('Global broadcast failed:', error);
      throw error;
    }
  }
}

export default new BroadcastService();

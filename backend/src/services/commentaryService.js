import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

class CommentaryService {
  /**
   * Get commentary for a specific match
   */
  async getCommentaryByMatch(matchId, options = {}) {
    try {
      const limit = options.limit || 20;
      const offset = options.offset || 0;

      const { data, error } = await supabase
        .from('commentary')
        .select('*')
        .eq('match_id', matchId)
        .order('timestamp', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        logger.error(`Get commentary for match ${matchId} failed:`, error);
        throw error;
      }

      return data;
    } catch (error) {
      logger.error('Commentary service error:', error);
      throw error;
    }
  }

  /**
   * Get highlights for a match
   */
  async getHighlights(matchId) {
    try {
      const { data, error } = await supabase
        .from('commentary')
        .select('*')
        .eq('match_id', matchId)
        .eq('is_highlight', true)
        .order('timestamp', { ascending: false });

      if (error) {
        logger.error(`Get highlights for match ${matchId} failed:`, error);
        throw error;
      }

      return data;
    } catch (error) {
      logger.error('Commentary service error:', error);
      throw error;
    }
  }

  /**
   * Delete commentary (admin only)
   */
  async deleteCommentary(commentaryId) {
    try {
      const { error } = await supabase
        .from('commentary')
        .delete()
        .eq('id', commentaryId);

      if (error) {
        logger.error(`Delete commentary ${commentaryId} failed:`, error);
        throw error;
      }

      logger.success(`Commentary deleted: ${commentaryId}`);
    } catch (error) {
      logger.error('Commentary service error:', error);
      throw error;
    }
  }
}

export default new CommentaryService();

import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

class MatchService {
  /**
   * Get all matches with optional filtering
   */
  async getAllMatches(filters = {}) {
    try {
      let query = supabase.from('matches').select('*');

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.sport) {
        query = query.eq('sport', filters.sport);
      }

      // Order by start time
      query = query.order('start_time', { ascending: false });

      const { data, error } = await query;

      if (error) {
        logger.error('Get all matches failed:', error);
        throw error;
      }

      return data;
    } catch (error) {
      logger.error('Match service error:', error);
      throw error;
    }
  }

  /**
   * Get a single match by ID
   */
  async getMatchById(matchId) {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .eq('id', matchId)
        .single();

      if (error) {
        logger.error(`Get match ${matchId} failed:`, error);
        throw error;
      }

      return data;
    } catch (error) {
      logger.error('Match service error:', error);
      throw error;
    }
  }

  /**
   * Create a new match
   */
  async createMatch(matchData) {
    try {
      const { data, error } = await supabase
        .from('matches')
        .insert({
          home_team: matchData.homeTeam,
          away_team: matchData.awayTeam,
          sport: matchData.sport,
          venue: matchData.venue,
          start_time: matchData.startTime,
          status: 'scheduled',
          home_score: 0,
          away_score: 0
        })
        .select()
        .single();

      if (error) {
        logger.error('Create match failed:', error);
        throw error;
      }

      logger.success(`Match created: ${data.id}`);
      return data;
    } catch (error) {
      logger.error('Match service error:', error);
      throw error;
    }
  }

  /**
   * Get live matches
   */
  async getLiveMatches() {
    return this.getAllMatches({ status: 'live' });
  }

  /**
   * Get upcoming matches
   */
  async getUpcomingMatches() {
    return this.getAllMatches({ status: 'scheduled' });
  }
}

export default new MatchService();

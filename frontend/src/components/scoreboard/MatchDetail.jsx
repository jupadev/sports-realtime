import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useWebSocket } from '../../hooks/useWebSocket';
import LiveIndicator from './LiveIndicator';
import CommentaryFeed from './CommentaryFeed';

export default function MatchDetail() {
  const { matchId } = useParams();
  const { matchData, commentary, isConnected, isLoading } = useWebSocket(matchId);

  // Track which values are animating
  const [animatingFields, setAnimatingFields] = useState({
    homeScore: false,
    awayScore: false,
    currentOver: false
  });

  // Detect value changes and trigger animations
  useEffect(() => {
    if (!matchData) return;

    // Trigger animation for home score
    setAnimatingFields(prev => ({ ...prev, homeScore: true }));
    const homeTimer = setTimeout(() => {
      setAnimatingFields(prev => ({ ...prev, homeScore: false }));
    }, 1000);

    return () => clearTimeout(homeTimer);
  }, [matchData?.home_score]);

  useEffect(() => {
    if (!matchData) return;

    // Trigger animation for away score
    setAnimatingFields(prev => ({ ...prev, awayScore: true }));
    const awayTimer = setTimeout(() => {
      setAnimatingFields(prev => ({ ...prev, awayScore: false }));
    }, 1000);

    return () => clearTimeout(awayTimer);
  }, [matchData?.away_score]);

  useEffect(() => {
    if (!matchData) return;

    // Trigger animation for time/over
    setAnimatingFields(prev => ({ ...prev, currentOver: true }));
    const overTimer = setTimeout(() => {
      setAnimatingFields(prev => ({ ...prev, currentOver: false }));
    }, 1000);

    return () => clearTimeout(overTimer);
  }, [matchData?.current_over]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </div>
    );
  }

  if (!matchData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>Match not found</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link to="/" className="btn btn-ghost mb-4">
        ← Back to Scoreboard
      </Link>

      {/* Connection Status */}
      <div className="mb-4">
        {isConnected ? (
          <div className="alert alert-success">
            <span>✅ Live updates enabled</span>
          </div>
        ) : (
          <div className="alert alert-warning">
            <span>⚠️ Disconnected - Reconnecting...</span>
          </div>
        )}
      </div>

      {/* Match Header */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h2 className="card-title text-2xl">
              {matchData.home_team} vs {matchData.away_team}
            </h2>
            <LiveIndicator status={matchData.status} />
          </div>

          {/* Score Display */}
          <div className="grid grid-cols-2 gap-8 py-6">
            <div className="text-center">
              <div className="text-lg font-semibold mb-2">{matchData.home_team}</div>
              <div className={`text-5xl font-bold transition-all duration-1000 ${animatingFields.homeScore ? 'score-pulse' : ''}`}>
                {matchData.home_score}
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold mb-2">{matchData.away_team}</div>
              <div className={`text-5xl font-bold transition-all duration-1000 ${animatingFields.awayScore ? 'score-pulse' : ''}`}>
                {matchData.away_score}
              </div>
            </div>
          </div>

          {/* Match Info */}
          <div className="stats shadow">
            <div className="stat">
              <div className="stat-title">Sport</div>
              <div className="stat-value text-2xl">{matchData.sport}</div>
            </div>
            {matchData.current_over && (
              <div className="stat">
                <div className="stat-title">
                  {matchData.sport === 'cricket' ? 'Over' : 'Time'}
                </div>
                <div className={`stat-value text-2xl transition-all duration-1000 ${animatingFields.currentOver ? 'score-pulse' : ''}`}>
                  {matchData.current_over}
                </div>
              </div>
            )}
            <div className="stat">
              <div className="stat-title">Status</div>
              <div className="stat-value text-2xl capitalize">{matchData.status}</div>
            </div>
          </div>

          {matchData.venue && (
            <div className="mt-4 text-base-content/70">
              📍 {matchData.venue}
            </div>
          )}
        </div>
      </div>

      {/* Commentary Feed */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h3 className="card-title mb-4">Live Commentary</h3>
          <CommentaryFeed commentary={commentary} loading={false} />
        </div>
      </div>
    </div>
  );
}

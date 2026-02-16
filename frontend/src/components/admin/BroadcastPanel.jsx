import { useState, useEffect } from 'react';
import { matchAPI } from '../../services/api';
import MatchUpdater from './MatchUpdater';
import CommentaryInput from './CommentaryInput';
import wsService from '../../services/websocket';

export default function BroadcastPanel({ token }) {
  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liveUpdatesEnabled, setLiveUpdatesEnabled] = useState(true);

  useEffect(() => {
    loadMatches();

    // Subscribe to WebSocket updates for real-time sync
    const handleScoreUpdate = (message) => {
      if (!liveUpdatesEnabled) return;

      // Update the match in the matches array
      setMatches(prevMatches =>
        prevMatches.map(match =>
          match.id === message.matchId
            ? {
                ...match,
                home_score: message.data.homeScore,
                away_score: message.data.awayScore,
                current_over: message.data.currentOver,
                status: message.data.status,
                updated_at: message.data.updatedAt
              }
            : match
        )
      );

      // Update selected match if it's the one being updated
      setSelectedMatch(prev =>
        prev?.id === message.matchId
          ? {
              ...prev,
              home_score: message.data.homeScore,
              away_score: message.data.awayScore,
              current_over: message.data.currentOver,
              status: message.data.status,
              updated_at: message.data.updatedAt
            }
          : prev
      );
    };

    const handleStatusChange = (message) => {
      if (!liveUpdatesEnabled) return;

      // Update match status
      setMatches(prevMatches =>
        prevMatches.map(match =>
          match.id === message.matchId
            ? { ...match, status: message.status }
            : match
        )
      );

      setSelectedMatch(prev =>
        prev?.id === message.matchId
          ? { ...prev, status: message.status }
          : prev
      );
    };

    // Subscribe to all score updates
    wsService.subscribe('score:update', handleScoreUpdate);
    wsService.subscribe('match:status', handleStatusChange);

    return () => {
      wsService.unsubscribe('score:update', handleScoreUpdate);
      wsService.unsubscribe('match:status', handleStatusChange);
    };
  }, [liveUpdatesEnabled]);

  const loadMatches = async () => {
    try {
      setLoading(true);
      const response = await matchAPI.getAll();
      setMatches(response.data.data);

      // Auto-select first live match
      const liveMatch = response.data.data.find(m => m.status === 'live');
      if (liveMatch) {
        setSelectedMatch(liveMatch);
      } else if (response.data.data.length > 0) {
        setSelectedMatch(response.data.data[0]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>Error: {error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Live Updates Indicator */}
      {liveUpdatesEnabled && (
        <div className="alert alert-success mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>✅ Live updates enabled</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">🎛️ Broadcast Control Panel</h1>
        <p className="text-base-content/70">
          Update scores and add commentary - broadcasts in real-time to all connected clients
        </p>
      </div>

      {/* Match Selector */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <h2 className="card-title">Select Match</h2>
          <div className="flex gap-2 flex-wrap">
            {matches.map((match) => (
              <button
                key={match.id}
                className={`btn ${selectedMatch?.id === match.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedMatch(match)}
              >
                {match.home_team} vs {match.away_team}
                {match.status === 'live' && (
                  <span className="badge badge-error badge-sm ml-2">LIVE</span>
                )}
              </button>
            ))}
          </div>
          <button onClick={loadMatches} className="btn btn-ghost btn-sm mt-2">
            🔄 Refresh Matches
          </button>
        </div>
      </div>

      {selectedMatch ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Score Updater */}
          <MatchUpdater
            match={selectedMatch}
            onSuccess={(updatedMatch) => {
              // Update the match in the matches array without refetching
              if (updatedMatch) {
                setMatches(prevMatches =>
                  prevMatches.map(m => m.id === updatedMatch.id ? updatedMatch : m)
                );
                setSelectedMatch(updatedMatch);
              } else {
                // Fallback: refetch if no data returned
                loadMatches();
              }
            }}
          />

          {/* Commentary Input */}
          <CommentaryInput match={selectedMatch} onSuccess={() => {}} />
        </div>
      ) : (
        <div className="alert alert-info">
          <span>No matches available. Create a match first.</span>
        </div>
      )}

      {/* Info */}
      <div className="mt-8">
        <div className="alert alert-info">
          <div>
            <h3 className="font-bold">How it works:</h3>
            <ul className="list-disc list-inside mt-2 text-sm">
              <li>Select a match from the list above</li>
              <li>Update scores or add commentary using the forms</li>
              <li>Changes are instantly broadcast to all connected clients via WebSocket</li>
              <li>Updates are also saved to the database</li>
              <li>All broadcasts are validated with Zod and protected by Arcjet rate limiting</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

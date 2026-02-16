import { useState } from 'react';
import { useMatches } from '../../hooks/useMatches';
import MatchCard from './MatchCard';
import wsService from '../../services/websocket';

export default function LiveScoreboard() {
  const [filter, setFilter] = useState('all');
  const [sportFilter, setSportFilter] = useState('all');

  const { matches, loading, error, refreshMatches } = useMatches({
    status: filter === 'all' ? undefined : filter,
    sport: sportFilter === 'all' ? undefined : sportFilter
  });

  const [isConnected, setIsConnected] = useState(wsService.isConnected);

  // Monitor WebSocket connection
  useState(() => {
    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);

    wsService.subscribe('connected', handleConnected);
    wsService.subscribe('disconnected', handleDisconnected);

    return () => {
      wsService.unsubscribe('connected', handleConnected);
      wsService.unsubscribe('disconnected', handleDisconnected);
    };
  }, []);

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
          <span>Error loading matches: {error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-4xl font-bold">Live Sports</h1>
          <div className="flex items-center gap-2">
            {isConnected ? (
              <div className="badge badge-success gap-2">
                <div className="w-2 h-2 rounded-full bg-white"></div>
                Connected
              </div>
            ) : (
              <div className="badge badge-error gap-2">
                <div className="w-2 h-2 rounded-full bg-white"></div>
                Disconnected
              </div>
            )}
            <button onClick={refreshMatches} className="btn btn-sm btn-ghost">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-4 flex-wrap">
          {/* Status Filter */}
          <div className="join">
            <button
              className={`join-item btn btn-sm ${filter === 'all' ? 'btn-active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`join-item btn btn-sm ${filter === 'live' ? 'btn-active' : ''}`}
              onClick={() => setFilter('live')}
            >
              Live
            </button>
            <button
              className={`join-item btn btn-sm ${filter === 'scheduled' ? 'btn-active' : ''}`}
              onClick={() => setFilter('scheduled')}
            >
              Upcoming
            </button>
            <button
              className={`join-item btn btn-sm ${filter === 'finished' ? 'btn-active' : ''}`}
              onClick={() => setFilter('finished')}
            >
              Finished
            </button>
          </div>

          {/* Sport Filter */}
          <div className="join">
            <button
              className={`join-item btn btn-sm ${sportFilter === 'all' ? 'btn-active' : ''}`}
              onClick={() => setSportFilter('all')}
            >
              All Sports
            </button>
            <button
              className={`join-item btn btn-sm ${sportFilter === 'cricket' ? 'btn-active' : ''}`}
              onClick={() => setSportFilter('cricket')}
            >
              🏏 Cricket
            </button>
            <button
              className={`join-item btn btn-sm ${sportFilter === 'football' ? 'btn-active' : ''}`}
              onClick={() => setSportFilter('football')}
            >
              ⚽ Football
            </button>
          </div>
        </div>
      </div>

      {/* Matches Grid */}
      {matches.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-xl text-base-content/60">No matches found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}

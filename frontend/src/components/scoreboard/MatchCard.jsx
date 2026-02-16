import { Link } from 'react-router-dom';
import LiveIndicator from './LiveIndicator';

export default function MatchCard({ match }) {
  const getStatusBadge = (status) => {
    const badges = {
      live: 'badge-error',
      scheduled: 'badge-info',
      finished: 'badge-success'
    };
    return `badge ${badges[status] || 'badge-ghost'}`;
  };

  const getSportIcon = (sport) => {
    const icons = {
      cricket: '🏏',
      football: '⚽',
      basketball: '🏀',
      tennis: '🎾'
    };
    return icons[sport] || '🏅';
  };

  return (
    <Link to={`/match/${match.id}`}>
      <div className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow cursor-pointer">
        <div className="card-body">
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{getSportIcon(match.sport)}</span>
              <span className="text-xs uppercase font-semibold text-base-content/60">
                {match.sport}
              </span>
            </div>
            <LiveIndicator status={match.status} />
          </div>

          {/* Teams and Scores */}
          <div className="space-y-3">
            {/* Home Team */}
            <div className="flex justify-between items-center">
              <div className="font-semibold text-lg">{match.home_team}</div>
              <div className="text-2xl font-bold">{match.home_score}</div>
            </div>

            {/* Divider */}
            <div className="divider my-0">vs</div>

            {/* Away Team */}
            <div className="flex justify-between items-center">
              <div className="font-semibold text-lg">{match.away_team}</div>
              <div className="text-2xl font-bold">{match.away_score}</div>
            </div>
          </div>

          {/* Match Info */}
          <div className="mt-4 space-y-2">
            {match.current_over && (
              <div className="text-sm text-base-content/70">
                <span className="font-semibold">
                  {match.sport === 'cricket' ? 'Over:' : 'Time:'}
                </span>{' '}
                {match.current_over}
              </div>
            )}
            {match.venue && (
              <div className="text-sm text-base-content/70">
                📍 {match.venue}
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className={getStatusBadge(match.status)}>
                {match.status}
              </span>
              {match.start_time && (
                <span className="text-xs text-base-content/60">
                  {new Date(match.start_time).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

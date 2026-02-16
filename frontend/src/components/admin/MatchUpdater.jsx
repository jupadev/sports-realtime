import { useState, useEffect } from 'react';
import { broadcastAPI } from '../../services/api';

export default function MatchUpdater({ match, onSuccess }) {
  const [formData, setFormData] = useState({
    homeScore: match.home_score,
    awayScore: match.away_score,
    currentOver: match.current_over || '',
    status: match.status
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Sync form data when match prop updates (from WebSocket or refresh)
  useEffect(() => {
    setFormData({
      homeScore: match.home_score,
      awayScore: match.away_score,
      currentOver: match.current_over || '',
      status: match.status
    });
  }, [match.home_score, match.away_score, match.current_over, match.status]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await broadcastAPI.updateScore({
        matchId: match.id,
        homeScore: parseInt(formData.homeScore),
        awayScore: parseInt(formData.awayScore),
        currentOver: formData.currentOver,
        status: formData.status
      });

      setSuccess('Score updated and broadcast to all clients!');

      // Update local state with the response data (no need to refetch)
      if (onSuccess) onSuccess(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update score');
      console.error('update score failed:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h3 className="card-title">Update Score</h3>
        <p className="text-sm text-base-content/70 mb-4">
          {match.home_team} vs {match.away_team}
        </p>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success mb-4">
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">{match.home_team} Score</span>
              </label>
              <input
                type="number"
                min="0"
                className="input input-bordered"
                value={formData.homeScore}
                onChange={(e) => setFormData({ ...formData, homeScore: e.target.value })}
                required
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">{match.away_team} Score</span>
              </label>
              <input
                type="number"
                min="0"
                className="input input-bordered"
                value={formData.awayScore}
                onChange={(e) => setFormData({ ...formData, awayScore: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-control mb-4">
            <label className="label">
              <span className="label-text">
                {match.sport === 'cricket' ? 'Current Over' : 'Time'}
              </span>
            </label>
            <input
              type="text"
              placeholder={match.sport === 'cricket' ? '12.3' : '45+2'}
              className="input input-bordered"
              value={formData.currentOver}
              onChange={(e) => setFormData({ ...formData, currentOver: e.target.value })}
            />
          </div>

          <div className="form-control mb-6">
            <label className="label">
              <span className="label-text">Match Status</span>
            </label>
            <select
              className="select select-bordered"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="scheduled">Scheduled</option>
              <option value="live">Live</option>
              <option value="finished">Finished</option>
            </select>
          </div>

          <button
            type="submit"
            className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? 'Broadcasting...' : '🚀 Update & Broadcast'}
          </button>
        </form>
      </div>
    </div>
  );
}
